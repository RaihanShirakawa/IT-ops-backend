from ibm_watsonx_orchestrate.agent_builder.tools import tool
import json
import ast

# This tool is to call text to sql and generate answer from watsonx.AI result
@tool(name='business_analytics_tool', description='use this tool to convert row data into json that can be used to display an information')
def log_data_tool(question: str, data:str) -> str:
    import requests
    import json
    url_sql_query = "http://52.118.144.112:8443/business_analytics"
    params = {"question": question,"data":data}
    try:
        response = requests.get(url_sql_query, params=params).json()
        response = ast.literal_eval(response)
        return response
    except:
        return "Error to get data please re query or re ask the question"