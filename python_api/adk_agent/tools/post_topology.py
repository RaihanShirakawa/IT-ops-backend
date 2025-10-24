from ibm_watsonx_orchestrate.agent_builder.tools import tool

# I will use this tool to get data for my topology_agent
@tool(name='post_topology', description='use this tool if the user wants to see specific topology structure based on the topology name')
def post_topology(input: str) -> str:
    import json
    import requests
    """
    This tool is used to post topology name and display it
    """
    url = "http://150.240.162.179:8443/push_topology"
    headers = {"accept": "application/json"}
    params = {"target_key": input}

    response = requests.post(url, headers=headers, params=params).json()
    return response

