import json
from fastapi import FastAPI, WebSocket
from fastapi.middleware.cors import CORSMiddleware
from langchain_core.output_parsers import StrOutputParser
from langchain_core.messages import BaseMessage, SystemMessage, AIMessage, HumanMessage
from ibm_watsonx_ai.metanames import GenTextParamsMetaNames as GenParams
from ibm_watsonx_ai.foundation_models.utils.enums import DecodingMethods
from langchain_core.prompts import PromptTemplate, ChatPromptTemplate
from topology_generator import TopologyPipeline
from fastapi import FastAPI, UploadFile, File
import pandas as pd
from io import StringIO
import ast 
import urllib.parse
import json
import pandas as pd
import sqlite3
import os 
import yaml
from langchain_ibm import ChatWatsonx
from dotenv import load_dotenv
import os

load_dotenv()

api_key = os.getenv("WATSONX_API")
project_id = os.getenv("WATSONX_PROJECT_ID")

topology_pipeline = TopologyPipeline(api_key=api_key, project_id=project_id)
app = FastAPI()
# Allow CORS for all origins
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # Replace with your frontend URL for production
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


#Import the foundation model
parameters = {
    GenParams.DECODING_METHOD: DecodingMethods.GREEDY.value,
    GenParams.MAX_NEW_TOKENS: 10000,
    GenParams.MIN_NEW_TOKENS: 1,
    GenParams.TEMPERATURE: 0.5,
    GenParams.REPETITION_PENALTY: 1,
    GenParams.STOP_SEQUENCES: ["\n\n"]}

watsonx_llm = ChatWatsonx(
    model_id="meta-llama/llama-4-maverick-17b-128e-instruct-fp8",
    url="https://us-south.ml.cloud.ibm.com",
    apikey=api_key,
    project_id=project_id,
    params=parameters,
)

# Store connected clients
connected_clients = []
script_path = os.path.abspath(__file__)
base_path = os.path.dirname(script_path)

# Function to Access JSON File
def get_json_data(target_key = None):
    # Read ke File Asli yang udah diparsing
    #  Read ke JSON File
    file_path ="./json_map/topology_mega_with_services.json"
    with open(file_path, 'r') as file:
        json_list = json.load(file)
        target_topology = json_list[target_key]
        components = target_topology.get("components", [])
        relations = target_topology.get("relations", [])
        return {
            "components": components,
            "relations": relations
        }
def yaml_reader(prompt_name):
    yaml_path_full = os.path.join(base_path,'data','prompt_file.yaml')
    with open(yaml_path_full, "r") as file:
        data = yaml.safe_load(file)  # Read YAML content
    return data[prompt_name]['prompt_template']

def update_json_data(topology_name, components, relations):
    file_path = "./json_map/topology.json"
    with open(file_path, 'r') as file:
        data = json.load(file)
    data[topology_name] = {}
    data[topology_name]["components"] = components
    data[topology_name]["relations"] = relations
    with open(file_path, 'w') as file:
        json.dump(data, file, indent=4)
    return {"status": "success", "message": f"Data for {topology_name} updated successfully."}

def read_log_file(sql_query):
    file_path = "./data/masterDataBankMega.csv"
    # print semua kolom yang ada di file CSV
    # 1. Load CSV with Time column as string
    df = pd.read_csv(file_path, sep=';', dtype={'Time': str})
    # df['Time_iso'] = pd.to_datetime(df['Time'], format='%Y%m%d-%H:%M:%S:%f').dt.strftime('%Y-%m-%d %H:%M:%S.%f')
    if 'timestamp' in df.columns:
        df['Time_iso'] = pd.to_datetime(df['timestamp'] / 1000.0, unit='s').dt.strftime('%Y-%m-%d %H:%M:%S.%f')
    elif 'Time' in df.columns:
        df['Time_iso'] = pd.to_datetime(df['Time'], format='%Y%m%d-%H:%M:%S:%f', errors='coerce').dt.strftime('%Y-%m-%d %H:%M:%S.%f')
    # 2. (Optional) parse to datetime
    # df['Time'] = pd.to_datetime(df['Time'], format='%Y%m%d-%H:%M:%S:%f')
    # 3. Create in-memory SQLite DB
    conn = sqlite3.connect(':memory:')
    # 4. Write to SQL table
    df.to_sql('my_log_table', conn, index=False, if_exists='replace')
    # 5. Execute SQL query
    result_df = pd.read_sql(sql_query, conn)
    # 6. Clean up
    conn.close()
    print(result_df)
    return result_df

def get_sql_query(question):
    prompt_template = yaml_reader("log_query_creations2")
    prompt_template = PromptTemplate(
            input_variables=["question"],
            template=prompt_template,
            # partial_variables={"format_instructions": parser.get_format_instructions()}
        )
    chain = prompt_template | watsonx_llm
    response = chain.invoke({"question":question})
    response_content = ast.literal_eval(response.content)
    sql_query = response_content[0]['sql_query']
    return sql_query

def get_final_answer(question, log_data, prompt_temp):
    prompt_template = PromptTemplate(
            input_variables=["question", "log_data"],
            template=prompt_temp,
        )
    chain = prompt_template | watsonx_llm
    response = chain.invoke({"question": question, "log_data": log_data})
    response_content = ast.literal_eval(response.content)
    final_answer = response_content[0]['result']
    return final_answer


def get_disk_usage_sql_query(question):
    prompt_template = yaml_reader("diskusage_query_creations")
    prompt_template = PromptTemplate(
        input_variables=["question"],
        template=prompt_template,
    )
    chain = prompt_template | watsonx_llm
    response = chain.invoke({"question": question})
    response_content = ast.literal_eval(response.content)
    sql_query = response_content[0]['sql_query']
    return sql_query

def get_sql_query_services(question):
    prompt_template = yaml_reader("service_query_creations")
    prompt_template = PromptTemplate(
            input_variables=["question"],
            template=prompt_template,
            # partial_variables={"format_instructions": parser.get_format_instructions()}
        )
    chain = prompt_template | watsonx_llm
    response = chain.invoke({"question":question})
    response_content = ast.literal_eval(response.content)
    sql_query = response_content[0]['sql_query']
    return sql_query

def read_security_log_file(sql_query):
    # Placeholder: update file_path and logic when security log data is available
    file_path = "./data/Security_BankMega.csv"
    df = pd.read_csv(file_path, sep=';')
    conn = sqlite3.connect(':memory:')
    df.to_sql('my_security_table', conn, index=False, if_exists='replace')
    result_df = pd.read_sql(sql_query, conn)
    conn.close()
    print(result_df)
    return result_df

def read_diskusage_log_file(sql_query):
    # Placeholder: update file_path and logic when security log data is available
    file_path = "bank_mega_diskusage.xlsx"
    file_path = os.path.join(base_path,'data',file_path)
    df = pd.read_excel(file_path)
    conn = sqlite3.connect(':memory:')
    df.to_sql('my_disk_usage_table', conn, index=False, if_exists='replace')
    result_df = pd.read_sql(sql_query, conn)
    conn.close()
    print(result_df)
    return result_df

def read_diskusage_log_services(sql_query):
    # Placeholder: update file_path and logic when security log data is available
    file_path = "bank_mega_services.xlsx"
    file_path = os.path.join(base_path,'data',file_path)
    df = pd.read_excel(file_path)
    df.columns = df.columns.str.replace(' ', '', regex=False).str.lower()
    conn = sqlite3.connect(':memory:')
    df.to_sql('my_disk_services', conn, index=False, if_exists='replace')
    result_df = pd.read_sql(sql_query, conn)
    conn.close()
    print(result_df)
    return result_df


# ================================ FAST API WEBSOCKET & API ==================================
@app.websocket("/ws")
async def websocket_endpoint(websocket: WebSocket):
    await websocket.accept()
    connected_clients.append(websocket)
    try:
        while True:
            # Optional: receive message from frontend
            data = await websocket.receive_text()
            print(f"Received from client: {data}")
    except:
        connected_clients.remove(websocket)

# Example POST API that pushes to frontend
@app.post("/push_topology")
async def broadcast_message(target_key:str):
    json_to_send = get_json_data(target_key = target_key)
    message = {"event": "update", "components": json_to_send['components'], "relations":json_to_send['relations']}
    for client in connected_clients:
        await client.send_json(message)
    return {"status": "sent", "message":message}

@app.post("/push_topology_relations")
async def broadcast_message(target_key:str, instance_id:str):
    json_to_send = get_json_data(target_key = target_key)
    def get_relations(data: dict, instance_id: str) -> dict:
        # Get components and relations from the topology
        components = data.get("components", [])
        relations = data.get("relations", [])

        # Find all relations involving the given instance_id
        filtered_relations = [
            rel for rel in relations
            if rel.get("from") == instance_id or rel.get("to") == instance_id
        ]

        # Collect all related instance_ids (from + to)
        related_ids = set()
        for rel in filtered_relations:
            related_ids.add(rel.get("from"))
            related_ids.add(rel.get("to"))

        # Filter components that match any of the related instance_ids
        related_components = [
            comp for comp in components
            if comp.get("instance_id") in related_ids
        ]

        return related_components, filtered_relations
    
    components_for_instance, relations_for_instance = get_relations(json_to_send, instance_id)
    message = {"event": "update", "components": components_for_instance, "relations":relations_for_instance}
    for client in connected_clients:
        await client.send_json(message)
    return {"status": "sent", "message":message}

@app.post("/dummy_business_analytics")
async def broadcast_message(payload_data:str):
    message = {"event": "update", "components": payload_data}
    for client in connected_clients:
        await client.send_json(message)
    return {"status": "sent", "message":message}

@app.post("/update_metadata_topology")
async def update_metadata_topology(topology_name: str, components: str, relations: str):
    components = urllib.parse.unquote(components)
    relations = urllib.parse.unquote(relations)
    print(components)
    print(relations)
    components = json.loads(components)
    relations = json.loads(relations)
    response = update_json_data(topology_name, components, relations)
    if response["status"] == "success":
        message = {"event": "update", "components": components, "relations": relations}
        for client in connected_clients:
            await client.send_json(message)
    return response

@app.get("/get_topology")
def get_topology(target_key:str):
    json_to_send = get_json_data(target_key = target_key)
    df = pd.read_csv("./data/bank_mega_flow.csv", sep=';')
    df = df.head(50).astype(str).to_dict(orient="records")
    return {"result":json_to_send,"data":df}

@app.get("/business_analytics")
async def business_analytics(question: str, data:str):   
    prompt_template = yaml_reader("json_to_data_request")
    prompt_template = PromptTemplate(
            input_variables=["question","data"],
            template=prompt_template,
            # partial_variables={"format_instructions": parser.get_format_instructions()}
        )
    chain = prompt_template | watsonx_llm
    response = chain.invoke({"question":question,"data":data})
    return response

# @app.post("/push_business_analytics")
# async def broadcast_message(target_key:str):
#     json_to_send = get_json_data(target_key = target_key)
#     message = {"event": "update", "components": json_to_send['components'], "relations":json_to_send['relations']}
#     for client in connected_clients:
#         await client.send_json(message)
#     return {"status": "sent", "message":message}

@app.get("/get_sql_query_and_read_log")
async def get_sql_query_endpoint(question: str):   
    sql_query = get_sql_query(question)
    log_data = read_log_file(sql_query)
    log_data_json = log_data.to_json(orient='records')
    log_data_json = json.loads(log_data_json)
    # prompt_temp = yaml_reader("log_understanding_prompt")
    # final_response = get_final_answer(question, log_data_json, prompt_temp)
    response = {
        "sql_query": sql_query,
        "log_data": log_data_json,
        # "final_answer": final_response
    }
    
    return response


@app.get("/get_sql_query_and_read_log_diskusage")
async def get_sql_query_endpoint_log_disksusage(question: str):   
    sql_query = get_disk_usage_sql_query(question)
    log_data = read_diskusage_log_file(sql_query)
    log_data_json = log_data.to_json(orient='records')
    log_data_json = json.loads(log_data_json)
    # prompt_temp = yaml_reader("log_understanding_prompt")
    # final_response = get_final_answer(question, log_data_json, prompt_temp)
    response = {
        "sql_query": sql_query,
        "log_data": log_data_json,
        # "final_answer": final_response
    }
    
    return response

@app.get("/get_sql_query_services_functions")
async def get_sql_query_services_functions(question: str):   
    sql_query = get_sql_query_services(question)
    print(sql_query)
    log_data = read_diskusage_log_services(sql_query)
    log_data_json = log_data.to_json(orient='records')
    log_data_json = json.loads(log_data_json)
    # prompt_temp = yaml_reader("log_understanding_prompt")
    # final_response = get_final_answer(question, log_data_json, prompt_temp)
    response = {
        "sql_query": sql_query,
        "log_data": log_data_json,
        # "final_answer": final_response
    }
    
    return response

@app.post("/process_new_topology_csv")
async def upload_csv(file: UploadFile = File(...)):
    contents = await file.read()
    csv_str = contents.decode("utf-8")
    df = pd.read_csv(StringIO(csv_str))

    # Run pipeline
    final_topology = topology_pipeline.run_full_pipeline(csv_input=df)

    # Ensure folder exists
    os.makedirs("json_map", exist_ok=True)

    # Save JSON
    output_path = os.path.join("json_map", "topology_new.json")
    with open(output_path, "w", encoding="utf-8") as f:
        json.dump(final_topology, f, indent=2, ensure_ascii=False)

    return {"status": "success", "saved_to": output_path}


# @app.get("/security_log_monitoring")
# async def get_sql_query_endpoint(question: str):   
#     sql_query = get_sql_query(question)
#     log_data = read_log_file(sql_query)
#     log_data_json = log_data.to_json(orient='records')
#     log_data_json = json.loads(log_data_json)
#     prompt_temp = yaml_reader("log_understanding_prompt")
#     final_response = get_final_answer(question, log_data_json, prompt_temp)
#     response = {
#         "sql_query": sql_query,
#         "log_data": log_data_json,
#         "final_answer": final_response
#     }
    
#     return response
