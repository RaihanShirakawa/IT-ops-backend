import json
from fastapi import FastAPI, WebSocket
from fastapi.middleware.cors import CORSMiddleware
from langchain_core.output_parsers import StrOutputParser
from langchain_core.messages import BaseMessage, SystemMessage, AIMessage, HumanMessage
from ibm_watsonx_ai.metanames import GenTextParamsMetaNames as GenParams
from ibm_watsonx_ai.foundation_models.utils.enums import DecodingMethods
from ibm_watsonx_ai import Credentials
from ibm_watsonx_ai.foundation_models import ModelInference
from ibm_watsonx_ai.metanames import GenTextParamsMetaNames as GenParams
from ibm_watsonx_ai.foundation_models.utils.enums import ModelTypes, DecodingMethods
# from langchain_core.prompts import PromptTemplate, ChatPromptTemplate
import ast 
import urllib.parse
import json
import pandas as pd
import sqlite3
import os 
import yaml
from langchain_ibm import ChatWatsonx
from dotenv import load_dotenv

import pandas as pd
from typing import Dict, List, Union
connected_clients = []



load_dotenv()

class TopologyPipeline:
    def __init__(self, api_key: str = None, project_id: str = None):
        self.script_path = os.path.abspath(__file__) if "__file__" in globals() else os.getcwd()
        self.base_path = os.path.dirname(self.script_path)
        self.api_key = api_key
        self.project_id = project_id

        # Default configs
        self.rows_per_process = 30  # predefined number of rows per process
        self.max_batches = 5         # predefined max batches per stage

        parameters = {
            GenParams.DECODING_METHOD: DecodingMethods.GREEDY.value,
            GenParams.MAX_NEW_TOKENS: 8000,
            GenParams.MIN_NEW_TOKENS: 1,
            GenParams.TEMPERATURE: 0.5,
            GenParams.REPETITION_PENALTY: 1,
            GenParams.STOP_SEQUENCES: [],
        }

        # self.watsonx_llm = ChatWatsonx(
        #     model_id="meta-llama/llama-4-maverick-17b-128e-instruct-fp8",
        #     url="https://us-south.ml.cloud.ibm.com",
        #     apikey=self.api_key,
        #     project_id=self.project_id,
        #     params=parameters,
        # 

        self.model_inference = ModelInference(
            model_id="meta-llama/llama-4-maverick-17b-128e-instruct-fp8",
            params=parameters,
            credentials=Credentials(
                api_key = self.api_key,
                url = "https://us-south.ml.cloud.ibm.com"),
            project_id=self.project_id
            )

    # ---- Split dataframe into chunks ----
    def chunk_dataframe(self, df: pd.DataFrame, chunk_size: int = 200) -> List[pd.DataFrame]:
        df = df.head(500)
        return [df[i:i+chunk_size] for i in range(0, len(df), chunk_size)]

    # ---- Read YAML prompt ----
    def yaml_reader(self, prompt_name):
        yaml_path_full = os.path.join(self.base_path, "data", "prompt_file.yaml")
        with open(yaml_path_full, "r") as file:
            data = yaml.safe_load(file)
        return data[prompt_name]["prompt_template"]

    # ---- Send chunk to AI ----
    def send_to_ai(self, raw_data_str: str) -> str:
        prompt_template = self.yaml_reader("topology_generator_prompt")
        generated_text = self.model_inference.generate_text(prompt=prompt_template.replace("{raw_data}", raw_data_str))
        return generated_text
    
    def send_to_ai_l2(self, raw_data_str: str) -> str:
        prompt_template = self.yaml_reader("topology_generator_prompt_l2")
        generated_text = self.model_inference.generate_text(prompt=prompt_template.replace("{raw_data}", raw_data_str))
        return generated_text
        # prompt = PromptTemplate(
        #     input_variables=["raw_data"],
        #     template=prompt_template,
        # )
        # chain = prompt | self.watsonx_llm
        # response = chain.invoke({"raw_data": raw_data_str})
        # return response.content

    # ---- Save result to file ----
    def save_to_file(self, folder: str, filename: str, content: str):
        os.makedirs(folder, exist_ok=True)
        filepath = os.path.join(folder, filename)
        with open(filepath, "w") as f:
            f.write(content)
        return filepath

    # ---- Batch process stage ----
    def batch_process(self, df: pd.DataFrame, process_name: str):
        chunks = self.chunk_dataframe(df, self.rows_per_process)
        output_files = []

        for i, chunk in enumerate(chunks[:self.max_batches], start=1):
            print(f"Processing {process_name} batch {i}/{len(chunks)}...")
            raw_data_str = json.dumps(chunk.to_dict(orient="records"))
            result = self.send_to_ai(raw_data_str)
            filename = f"_{process_name}_v{i}.txt"
            filepath = self.save_to_file(f"./topology_processor/{process_name}", filename, result)
            output_files.append(filepath)
        return output_files

    # ---- Read and reprocess text files ----
    def reprocess_files(self, input_folder: str, output_folder: str, process_name: str):
        files = sorted([os.path.join(input_folder, f) for f in os.listdir(input_folder) if f.endswith(".txt")])
        output_files = []

        for i, batch_files in enumerate([files[x:x+self.max_batches] for x in range(0, len(files), self.max_batches)], start=1):
            combined_text = "\n".join([open(f).read() for f in batch_files])
            print(f"Reprocessing {process_name} batch {i} with {len(batch_files)} files...")
            result = self.send_to_ai_l2(combined_text)
            filename = f"_{process_name}_v{i}.txt"
            filepath = self.save_to_file(output_folder, filename, result)
            output_files.append(filepath)
        return output_files

    def clean_result(self, result: str) -> str:
        import re
        # Remove leading/trailing triple quotes with optional 'json'
        return re.sub(r"^('{3}json\s*|'{3})|('{3})$", "", result.strip(), flags=re.DOTALL).strip()
    # ---- Final stage ----

    def final_process(self, input_folder: str, output_file: str):
        files = sorted([os.path.join(input_folder, f) for f in os.listdir(input_folder) if f.endswith(".txt")])
        combined_text = "\n".join([open(f).read() for f in files])
        print(f"Running final process with {len(files)} files...")

        result = self.send_to_ai_l2(combined_text)
        try:
            cleaned_result = self.clean_result(result)
        except:
            cleaned_result = result

        # Convert string to JSON (if possible)
        if isinstance(cleaned_result, str):
            try:
                result_json = json.loads(cleaned_result)
            except json.JSONDecodeError:
                result_json = {"result": cleaned_result}
        else:
            result_json = cleaned_result

        # Ensure folder exists
        os.makedirs("./json_map", exist_ok=True)

        # Full save path
        save_path = os.path.join("./json_map", output_file)

        # Overwrite if exists
        with open(save_path, "w", encoding="utf-8") as f:
            json.dump(result_json, f, indent=4, ensure_ascii=False)

        print(f"File saved (replaced if existed): {save_path}")
        return result_json

    # ---- Run full pipeline ----
    def run_full_pipeline(self, csv_input: Union[str, pd.DataFrame]):
        # Accept CSV string or DataFrame
        if isinstance(csv_input, str):
            from io import StringIO
            df = pd.read_csv(StringIO(csv_input))
        elif isinstance(csv_input, pd.DataFrame):
            df = csv_input.copy()
        else:
            raise ValueError("csv_input must be a CSV string or a pandas DataFrame")

        # Stage 1: Initial process
        print("=== Stage 1: Process CSV to process_1 ===")
        self.batch_process(df, "process_1")

        # Stage 2: Reprocess from process_1 → process_2
        print("=== Stage 2: Reprocess files into process_2 ===")
        self.reprocess_files("./topology_processor/process_1", "./topology_processor/process_2", "process_2")

        # Stage 3: Final combination
        print("=== Stage 3: Final aggregation ===")
        final_result = self.final_process("./topology_processor/process_2", "model_final_result.json")
        return final_result
