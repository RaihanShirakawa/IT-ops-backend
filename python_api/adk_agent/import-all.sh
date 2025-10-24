set -x
orchestrate tools import -k python -f tools/log_data_tool.py -r tools/requirements.txt
orchestrate tools import -k python -f tools/post_topology.py -r tools/requirements.txt
orchestrate tools import -k python -f tools/security_tool.py -r tools/requirements.txt
orchestrate agents import -f agents/it_agentic_ai.yaml


