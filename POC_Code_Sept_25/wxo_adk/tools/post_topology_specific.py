from ibm_watsonx_orchestrate.agent_builder.tools import tool

# I will use this tool to get data for my topology_agent
@tool(name='post_topology', description='use this tool if the user wants to see specific topology structure based on the topology name and the information about it and specific hostname')
def post_topology(input: str, hostname:str) -> str:
    import json
    import requests
    """
    This tool is used to post topology name and display it
    """
    url = "http://52.118.144.112:8443/push_topology_relations"
    headers = {"accept": "application/json"}
    params = {"target_key": input, "instance_id": hostname}

    # try:
    response_post = requests.post(url, headers=headers, params=params).json()
    return json.dumps({"response_post":response_post})