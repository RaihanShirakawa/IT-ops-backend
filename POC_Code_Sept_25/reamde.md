# This is a source code for POC Bank Mega (September 2025)

## List of Provided Agents
1. Agentic AI for Comprehensive Log (1 Tools -> Set up Connections to Event Automation and set the query)
2. Agentic AI for Server Compliance Monitoring
(1 Tools -> set up connections to event automations and get the query)
3. Agentic AI for Knowledge Database (1 tools to vector database (Vector Search and Retrieve using Elastic Search))
4. Agentic AI for Business Intelligence (Auto generate dashboard)
Scope dari Dashboard:
a. Ambil data dari Log terus buat grafik dari SQL query Log nya
b. Predictive Maintenance 
c. Prescriptive Maintenance
d. Forecasting Model (What to forecast ya?)
a. Dashboard for everything if they are requsted
5. Agentic AI for Topology QnA (1 tools to do QnA to provided topology)
6. Agentic AI for Maintenance QnA ( 1 tools to event automations)

## Workflow Agents
1. Log Development (Workflow Based)
Get Data From Log (List of Log including source and target and status) -> Generated Topology in JSON Format -> add another data -> regenerate and update the topology -> get status.
2. Prescriptive and Predictive Maintenance (ML Service) Data to ML to Database (Terakhiran ketika datanya sudah lengkap.)
3. Agent to convert log into tabular data (Manually and helped by Event Automations). Done.

## Tools used
1. Vector Database -> 1. To store log after scanning and to store document or knowledge 
2. Database -> to store tabular data for presrciptive and predictive maintenance.
