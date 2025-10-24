from ibm_watsonx_orchestrate.agent_builder.tools import tool
import json
import ast

# This tool is to call text to sql and generate answer from watsonx.AI result
@tool(name='log_usage_tool', description='use this tool to usage information of every ip, hostname, and infrastructure')
def log_data_tool(question: str) -> str:
    import requests
    import json
    # url_sql_query = "http://52.118.144.112:8443/get_sql_query_and_read_log"
    url_sql_query = "http://52.118.144.112:8443/get_sql_query_and_read_log_diskusage"
    params = {"question": question}
    try:
        response = requests.get(url_sql_query, params=params).json()
        response_sql = response['sql_query']
        scoring_response = response['log_data']
        return scoring_response
    except:
        return "Error to get data please re query or re ask the question"