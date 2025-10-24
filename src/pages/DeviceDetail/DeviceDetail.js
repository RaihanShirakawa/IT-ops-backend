import Footer from '../../components/Footer/Footer';
import NavBar from '../../components/Navbar/AnalysisNavbar';
import RelationDetail from '../../assets/Relation Detail.svg';
import { Tag } from '@carbon/react';
import Devicedetail from '../../assets/Device Details.png'
import './DeviceDetail.scss';
import Topology from './Topology';
import { Grid, Column } from '@carbon/react';
import * as go from 'gojs';
import { ReactDiagram } from 'gojs-react';
import "./topology.css";
import { Close } from '@carbon/icons-react';
import React, { useEffect, useRef, useState } from 'react';
import Database from '../../assets/Database.png';
import Network from '../../assets/Network.png';
import Storage from '../../assets/Storage.png';
import Server from '../../assets/Server.png';
import LoadBalancer from '../../assets/Load Balancer.png';
import { useLocation } from 'react-router-dom';
import axios from 'axios';
import { Loading } from '@carbon/react';
import Cube from '../../assets/Cube.png';
import { useCookies } from 'react-cookie';
import { useWebChat } from '../../components/DeviceAnalysis/WebChatProvider';

export default function DeviceDetail() {
    const location = useLocation();
    const queryParams = new URLSearchParams(location.search);
    const deviceName = queryParams.get('device_name');

    const diagramRef = React.useRef(null);
    const [modalIsOpen, setModalIsOpen] = useState(false);
    const [modalContent, setModalContent] = useState('');

    const [deviceDetail, setDeviceDetail] = useState(null);
    const [nodeDataArray, setNodeDataArray] = useState(null);
    const [linkDataArray, setLinkDataArray] = useState(null);
    const [listOfApplicationsImpacted, setListOfApplicationsImpacted] = useState(null);
    const [isLoading, setIsLoading] = useState(false);

    const [cookies, setCookie, removeCookie] = useCookies(['itopsChatSessionID']);

    const { instance } = useWebChat();

    useEffect(() => {
        const fetchData = async () => {
            try {
                setIsLoading(true);
                const response = await axios.get(`${process.env.REACT_APP_API_URL}/device-detail?device_name=${deviceName}`);

                if (response.status === 200) {
                    const data = response.data;

                    // Convert `listOfApplicationsImpacted` to an array if it's a string
                    const applicationsImpacted = Array.isArray(data.listOfApplicationsImpacted)
                        ? data.listOfApplicationsImpacted
                        : [data.listOfApplicationsImpacted];

                    console.log(response.data);

                    setDeviceDetail(data.deviceDetail);
                    setNodeDataArray(data.nodeDataArray);
                    setLinkDataArray(data.linkDataArray);
                    setListOfApplicationsImpacted(applicationsImpacted);

                    console.log(deviceDetail);
                }
            } catch (error) {
                console.log("Error fetching data:", error);
            } finally {
                setIsLoading(false);
            }
        };

        fetchData();
    }, []);


    function initDiagram() {
        const $ = go.GraphObject.make;

        const diagram = $(go.Diagram, {
            initialContentAlignment: go.Spot.Center,
            'undoManager.isEnabled': true,
            'clickCreatingTool.archetypeNodeData': { text: 'new node', color: 'lightblue' },
            model: new go.GraphLinksModel({
                linkKeyProperty: 'key'
            })
        });

        // Link template with conditional arrows for two-way links
        diagram.linkTemplate =
            $(go.Link,
                {
                    relinkableFrom: true,
                    relinkableTo: true,
                    reshapable: true,
                    resegmentable: true
                },
                $(go.Shape, { stroke: "black", strokeWidth: 2 }),
                $(go.Shape, { fromArrow: "Backward", stroke: "black", fill: "black" },
                    new go.Binding("visible", "two_way", (twoWay) => twoWay === true)
                ),
                $(go.Shape, { toArrow: "Standard", stroke: "black", fill: "black" })
            );

        // Node template
        diagram.nodeTemplate = $(
            go.Node, 'Vertical',
            {
                locationSpot: go.Spot.Center,
                click: (e, node) => {
                    const clickedNode = node.data;

                    setModalIsOpen(true);
                    setModalContent(clickedNode);
                }
            },
            new go.Binding('location', 'loc', go.Point.parse).makeTwoWay(go.Point.stringify),

            $(go.Picture, {
                margin: 10, width: 50, height: 50,
            }, new go.Binding('source', 'type', (type) => {
                switch (type) {
                    case 'Server': return Server;
                    case 'Network': return Network;
                    case 'Storage': return Storage;
                    case 'Database': return Database;
                    case 'LoadBalancer': return LoadBalancer;
                    default: return Server;
                }
            })),

            $(go.Panel, 'Auto',
                $(go.Panel, 'Horizontal',
                    $(go.TextBlock, {
                        margin: new go.Margin(5), font: 'bold 14px "Myriad Pro", sans-serif', background: 'lightgrey',
                        wrap: go.TextBlock.WrapFit,
                    }, new go.Binding('text').makeTwoWay()),

                    $(go.Shape, { width: 5, height: 15, strokeWidth: 0, alignment: go.Spot.Left },
                        new go.Binding('fill', 'is_active', (active) => {
                            console.log(active);  // Debug to see what the actual value of is_active is
                            return active === true ? 'blue' : 'red';
                        }),
                        new go.Binding('height', 'text', (text, obj) => {
                            const textBlock = obj.findObject('TEXTBLOCK');
                            return textBlock ? textBlock.actualBounds.height : 0;
                        })
                    )
                )
            )
        );

        diagram.layout = $(go.LayeredDigraphLayout, {
            direction: 90,
            layerSpacing: 50,
        });

        return diagram;
    }

    const handleClose = () => {
        setModalIsOpen(false); // Close the modal
    };

    const DeviceDetailRow = ({ label, value }) => (
        <div style={{ display: 'flex', justifyContent: 'space-between', gap: '20px', marginBottom: '5px' }}>
            <p className='node-device-detail-form'>{label}:</p>
            <p className='node-device-detail-form-value'>{value || "N/A"}</p>
        </div>
    )

    const renderModalContent = () => {
        const { type, details } = modalContent;
    
        switch (type) {
            case "Server":
                return (
                    <>
                        <DeviceDetailRow label="Device Type" value={details.device_name} />
                        <DeviceDetailRow label="Model" value={details.model} />
                        <DeviceDetailRow label="Manufacturer" value={details.manufacturer} />
                        <DeviceDetailRow label="Number of Cores" value={details.number_of_cores} />
                        <DeviceDetailRow label="OS Version" value={details.os_version} />
                        <DeviceDetailRow label="Hostname" value={details.hostname} />
                        <DeviceDetailRow label="IP Address" value={details.ip_address} />
                        <DeviceDetailRow label="Monitored" value={details.monitored} />
                        <DeviceDetailRow label="Classification" value={details.classification} />
                        <DeviceDetailRow label="App Status" value={details.app_status} />
                        <DeviceDetailRow label="Is Active" value={details.is_active} />
                    </>
                );
            case "Storage":
                return (
                    <>
                        <DeviceDetailRow label="Device Name" value={details.device_name} />
                        <DeviceDetailRow label="Hostname" value={details.hostname} />
                        <DeviceDetailRow label="OS Version" value={details.os_version} />
                        <DeviceDetailRow label="IP Address" value={details.ip_address} />   
                        <DeviceDetailRow label="Criticality" value={details.criticality} />
                        <DeviceDetailRow label="Group" value={details.group} />
                    
                    </>
                );
            case "LoadBalancer":
                return (
                    <>
                        <DeviceDetailRow label="Device Name" value={details.device_name} />
                        <DeviceDetailRow label="Hostname" value={details.hostname} />
                        <DeviceDetailRow label="Failover State" value={details.failover_state} />
                        <DeviceDetailRow label="VS Load Balancer" value={details.vs_load_balancer} />
                        <DeviceDetailRow label="Load Balancer IP Address" value={details.load_balancer_ip_address} />
                        <DeviceDetailRow label="Port Virtual Server" value={details.port_virtual_server} />
                        <DeviceDetailRow label="Pool Load Balancer" value={details.failover_state} />
                        <DeviceDetailRow label="Server IP Address" value={details.failover_state} />
                        <DeviceDetailRow label="Group" value={details.group} />
                        <DeviceDetailRow label="Environment" value={details.environment} />
                    </>
                );
            default:
                return <p>Unknown device type</p>;
        }
    };
    

    const sendDeviceLogMessage = async () => {
        instance.elements.getMessageInput().setValue(`Log Analysis`);
        instance.elements.getMessageInput().getHTMLElement().focus();

        const btnElement = document.getElementById('WACInputContainer__SendButton')
        if (btnElement) {
            btnElement.click()
        }
    }

    return (
        <div>
            <NavBar title='IT & Operations' />

            <div style={{ position: 'relative', marginTop: '6.9rem' }}>
                <img src={RelationDetail} alt="Focal Point" style={{ width: '100%' }} />
            </div>


            <div>
                <div className='upload-document-container'>
                    <h2 className='blue-title-text'>DEVICE RELATIONSHIP DETAILS</h2>
                    <div style={{ height: '1px', background: 'var(--Border-border-subtle-00, #E0E0E0)', marginTop: '1rem' }}></div>
                    {isLoading && (
                        <div style={{
                            display: 'flex', justifyItems: 'center', alignItems: 'center', justifyContent: 'center', justifyItems: 'center',
                            height: '100%', width: '100%', marginTop: '2rem'
                        }}>
                            <Loading className={'some-class'} withOverlay={false} />
                        </div>
                    )}
                    {!isLoading && deviceDetail && (
                        <div style={{ marginTop: '0.5rem', display: 'flex', justifyContent: 'space-between' }}>
                            <div style={{ display: 'flex' }}>
                                <div style={{ display: 'flex', alignItems: 'flex-start', marginTop: '0.7rem' }}>
                                    <img src={Devicedetail} alt='Logo' style={{ width: 80, height: 'auto' }} />
                                </div>
                                <div style={{ marginLeft: '2rem', marginTop: '0.5rem' }}>
                                    <div style={{ display: 'flex', gap: '15px' }}>
                                        <h2 className='black-doc-upload-text' style={{ marginTop: '5px' }}>{deviceDetail.hostname}</h2>
                                        {
                                            nodeDataArray[0]?.details?.is_active ? (
                                                <Tag type='green' size="sm" key={"green"}>{'Active'}</Tag>
                                            ) : (
                                                <Tag type='red' size="sm" key={"red"}>{'Inactive'}</Tag>
                                            )
                                        }
                                    </div>
                                    <div className='container-details'>
                                        <div className='left-details'>
                                            <p className='secondary-text'>Hostname</p>
                                            <p className='secondary-text'>Last Maintenance</p>
                                            <p className='secondary-text'>Data Center</p>
                                            <p className='secondary-text'>CPU Usage</p>
                                            <p className='secondary-text'>RAM Usage</p>
                                            <p className='secondary-text'>Storage Usage</p>
                                            <p className='secondary-text'>Network Traffic</p>
                                            <p className='secondary-text'>Active Connection</p>
                                            <p className='secondary-text'>PIC</p>
                                            <p className='secondary-text'>Software Installed</p>
                                        </div>
                                        <div className='right-details'>
                                            <p className='secondary-text'>{deviceDetail.hostname}</p>
                                            <p className='secondary-text'>{deviceDetail.last_maintenance}</p>
                                            <p className='secondary-text'>{deviceDetail.data_center}</p>
                                            <p className='secondary-text'>{deviceDetail.cpu_usage} </p>
                                            <p className='secondary-text'>{deviceDetail.ram_usage}</p>
                                            <p className='secondary-text'>{deviceDetail.storage_usage}</p>
                                            <p className='secondary-text'>{deviceDetail.network_traffic}</p>
                                            <p className='secondary-text'>{deviceDetail.active_connection}</p>
                                            <p className='secondary-text'>{deviceDetail.pic}</p>
                                            <p className='secondary-text'>{deviceDetail.software_installed}</p>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    )}

                </div>

                <div className='upload-document-container'>
                    <h2 className='blue-title-text'>TOPOLOGY MAP</h2>
                    <div style={{ height: '1px', background: 'var(--Border-border-subtle-00, #E0E0E0)', marginTop: '1rem' }}></div>
                    {isLoading && (
                        <div style={{
                            display: 'flex', justifyItems: 'center', alignItems: 'center', justifyContent: 'center', justifyItems: 'center',
                            height: '100%', width: '100%', marginTop: '2rem'
                        }}>
                            <Loading className={'some-class'} withOverlay={false} />
                        </div>
                    )}
                    {!isLoading && nodeDataArray != null && linkDataArray != null && listOfApplicationsImpacted != null && (
                        <div style={{ marginTop: '1rem', display: 'flex', justifyContent: 'space-between' }}>
                            <Grid>
                                <Column lg={16}>
                                    <h2 className='application-text'>Applications at the risk of error</h2>
                                    <br></br>
                                    <div style={{ display: 'flex', gap: '20px', marginBottom: '1rem' }}>
                                        {listOfApplicationsImpacted && listOfApplicationsImpacted.map((app, index) => (
                                            <div key={index} className='application-container'>
                                                <img src={Cube} alt="Cube" width={10} height={10} />
                                                <p className='application-text'>{app}</p>
                                            </div>
                                        ))}
                                    </div>

                                </Column>
                                <Column lg={9}>
                                    <div className={"diagram-component"} ref={diagramRef}>
                                        <ReactDiagram
                                            initDiagram={initDiagram}
                                            divClassName='diagram-component'
                                            nodeDataArray={nodeDataArray}
                                            linkDataArray={linkDataArray}
                                        />
                                    </div>
                                </Column>
                                {modalIsOpen && (
                                    <Column lg={7}>
                                        <div className='device-details-container'>
                                            <div className='node-modal' style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
                                                <div style={{ display: 'flex', gap: '10px', flexDirection: 'column' }}>
                                                    <Close onClick={handleClose} style={{ cursor: 'pointer' }} />
                                                    {renderModalContent()}
                                                </div>
                                                <button className='view-device' 
                                                    style={{ marginTop: '1rem' }}
                                                    onClick={() => sendDeviceLogMessage()}>
                                                    View device log
                                                </button>
                                            </div>
                                        </div>
                                    </Column>
                                )}
                            </Grid>
                        </div>
                    )}
                </div>
            </div>

            <Footer />
        </div>
    );
}
