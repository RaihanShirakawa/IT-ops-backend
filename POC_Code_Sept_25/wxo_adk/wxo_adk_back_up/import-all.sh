set -x
orchestrate tools import -k python -f tools/log_data_tool.py -r tools/requirements.txt
orchestrate tools import -k python -f tools/post_topology.py -r tools/requirements.txt
orchestrate tools import -k python -f tools/business_analytics_tool.py -r tools/requirements.txt
orchestrate tools import -k python -f tools/log_usage_tool.py -r tools/requirements.txt
orchestrate agents import -f agents/supervisor_agent.yaml


