import * as go from 'gojs';
import { ReactDiagram } from 'gojs-react';
import NavBar from '../../components/Navbar/AnalysisNavbar';
import RelationDetail from '../../assets/Relation Detail.svg';
import React, { useEffect, useRef, useState } from 'react';
import Database from '../../assets/Database.png';
import Network from '../../assets/Network.png';
import Storage from '../../assets/Storage.png';
import Server from '../../assets/Server.png';
import LoadBalancer from '../../assets/Load Balancer.png';
import { Grid, Column, Loading } from '@carbon/react';
import { Close } from '@carbon/icons-react';

export default function TopologyArchitecture() {
    const diagramRef = useRef(null);
    const socketRef = useRef(null);

    // State untuk data dan UI
    const [nodeData, setNodeData] = useState([]);
    const [linkData, setLinkData] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [modalIsOpen, setModalIsOpen] = useState(false);
    const [modalContent, setModalContent] = useState(null);

    const closeModal = () => {
        setModalIsOpen(false);
        setModalContent(null);
    };

    // --- EFFECT 1 (UTAMA): MANAJEMEN KONEKSI WEBSOCKET ---
    useEffect(() => {
        const wsUrl = 'ws://52.118.144.112:8443//ws';
        const ws = new WebSocket(wsUrl);
        socketRef.current = ws;

        ws.onopen = () => {
            console.log("WebSocket connection established.");
            setError(null);
            ws.send('topology_main_process');
        };

        ws.onmessage = (event) => {
            const serverMessage = JSON.parse(event.data);
            console.log("Message received from server:", serverMessage);

            if (serverMessage.event === 'update' && serverMessage.components && serverMessage.relations) {
                setNodeData(serverMessage.components);
                setLinkData(serverMessage.relations);
                setLoading(false);
            } else if (serverMessage.event === 'error') {
                setError(serverMessage.message);
                setLoading(false);
            }
        };

        ws.onerror = (err) => {
            console.error("WebSocket error:", err);
            setError("Failed to connect to the topology service.");
            setLoading(false);
        };

        ws.onclose = () => {
            console.log("WebSocket connection closed.");
        };

        return () => {
            ws.close();
        };
    }, []);

    // --- EFFECT 2: MENDENGARKAN PESAN DARI WATSON ASSISTANT ---
    useEffect(() => {
        const handleAssistantMessage = (event) => {
            const messageFromAssistant = event.detail;
            console.log(`Pesan dari asisten diterima di React: "${messageFromAssistant}"`);

            let targetTopologyKey = null;

            // if (messageFromAssistant.toLowerCase().includes('remedy')) {
            //     targetTopologyKey = 'remedy_topology';
            // } else if (messageFromAssistant.toLowerCase().includes('banking')) {
            //     targetTopologyKey = 'banking_core_topology';
            // } else if (messageFromAssistant.toLowerCase().includes('main')) {
            //     targetTopologyKey = 'topology_main_process';
            // }
            targetTopologyKey = messageFromAssistant.toLowerCase();
            if (targetTopologyKey && socketRef.current && socketRef.current.readyState === WebSocket.OPEN) {
                setLoading(true);
                socketRef.current.send(targetTopologyKey);
            }
        };

        window.addEventListener('assistantMessage', handleAssistantMessage);

        return () => {
            window.removeEventListener('assistantMessage', handleAssistantMessage);
        };
    }, []);

    // --- INISIALISASI DIAGRAM GOJS ---
    function initDiagram() {
        const $ = go.GraphObject.make;
        const diagram = $(go.Diagram, {
            initialAutoScale: go.Diagram.Uniform,
            initialContentAlignment: go.Spot.Center,
            'undoManager.isEnabled': true,
            model: new go.GraphLinksModel({ linkKeyProperty: 'key' })
        });

        // ==========================================================
        // === PERBAIKAN: ARAH PANAH DAN LAYOUT HIERARKI ===
        // ==========================================================
        
        // Template untuk garis penghubung (link)
        diagram.linkTemplate = $(go.Link, {
        routing: go.Link.AvoidsNodes,
        corner: 10
    },
        $(go.Shape, { stroke: "#525252", strokeWidth: 1.5 }), // Ini badan panah (garisnya)
        
        // INI YANG MEMBUAT KEPALA PANAH MENUNJUK KE NODE TUJUAN
        $(go.Shape, { toArrow: "Standard", stroke: "#525252", fill: "#525252" })
    );

        // Template untuk node
        diagram.nodeTemplate = $(go.Node, 'Vertical', {
            locationSpot: go.Spot.Center,
            click: (e, node) => {
                setModalContent(node.data);
                setModalIsOpen(true);
            },
            toolTip: $(go.Adornment, "Auto", $(go.TextBlock, { margin: 4 }, new go.Binding("text", "text")))
        },
            $(go.Panel, "Auto",
                $(go.Shape, "RoundedRectangle", { fill: "white", stroke: "#c0c0c0", strokeWidth: 1 }),
                $(go.Panel, 'Horizontal',
                    $(go.Picture, {
                        margin: 10, width: 50, height: 50,
                    }, new go.Binding('source', 'type', (type) => {
                        switch (type) {
                            case 'Server': return Server;
                            case 'Network': return Network;
                            case 'Storage': return Storage;
                            case 'Database': return Database;
                            case 'LoadBalancer': return LoadBalancer;
                            case 'System' : return Server;
                            case 'Service' : return LoadBalancer;
                            case 'Terminal' : return Network;
                            default: return Server;
                        }
                    })),
                    $(go.Panel, 'Table', { defaultAlignment: go.Spot.Left },
                        $(go.RowColumnDefinition, { row: 0, background: "#f0f0f0", separatorStrokeWidth: 1, separatorStroke: "#e0e0e0" }),
                        $(go.RowColumnDefinition, { row: 1 }),
                        $(go.TextBlock, {
                            row: 0,
                            margin: new go.Margin(5, 40, 5, 5),
                            font: 'bold 12px "IBM Plex Sans", sans-serif',
                            stroke: '#161616',
                            wrap: go.TextBlock.WrapFit,
                            width: 150,
                            textAlign: "center"
                        }, new go.Binding('text').makeTwoWay()),
                        $(go.Shape, "Rectangle", {
                            row: 0,
                            width: 10, height: 10,
                            strokeWidth: 0,
                            alignment: go.Spot.Right,
                            margin: new go.Margin(0, 10, 0, 0)
                        }, new go.Binding('fill', 'is_active', active => active ? '#24A148' : '#DA1E28')),
                        $(go.TextBlock, {
                            row: 1,
                            margin: new go.Margin(0, 5, 5, 5),
                            font: '10px "IBM Plex Sans", sans-serif',
                            stroke: '#525252',
                            textAlign: 'center',
                            width: 150,
                            wrap: go.TextBlock.None,
                            overflow: go.TextBlock.OverflowEllipsis
                        }, new go.Binding("text", "details", d => d ? d.type : ""))
                    )
                )
            )
        );

        // Pengaturan layout
        diagram.layout = $(go.LayeredDigraphLayout, {
            // FIX 2: Menggunakan direction 90 untuk layout hierarki dari atas ke bawah.
            direction: 90, 
            layerSpacing: 100,
            columnSpacing: 50
        });

        return diagram;
    }
    
    // --- RENDER KOMPONEN ---
    // ... (tidak ada perubahan di bagian JSX)
    if (loading && nodeData.length === 0) {
        return (
             <div>
                <NavBar title='IT & Operations' />
                <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '80vh' }}>
                    <Loading description="Connecting to topology service..." withOverlay={false} />
                </div>
            </div>
        )
    }

    if (error) {
         return (
             <div>
                <NavBar title='IT & Operations' />
                <div style={{ padding: '2rem', textAlign: 'center', color: 'red' }}>
                    <h3>Connection Error</h3>
                    <p>{error}</p>
                </div>
            </div>
        )
    }

    return (
        <div>
            <NavBar title='IT & Operations' />
            <div style={{ position: 'relative', marginTop: '6.9rem' }}>
                <img src={RelationDetail} alt="Focal Point" style={{ width: '100%' }} />
            </div>
            
            {loading && <Loading description="Loading new topology..." withOverlay={true} />}

            <div style={{ padding: '1rem' }}>
                <Grid>
                    <Column lg={modalIsOpen ? 10 : 16} md={modalIsOpen ? 8 : 8} sm={4}>
                        <div className={"diagram-component-container"} style={{ border: '1px solid #ccc', borderRadius: '4px', height: '700px' }}>
                            <ReactDiagram
                                ref={diagramRef}
                                initDiagram={initDiagram}
                                divClassName='diagram-component'
                                nodeDataArray={nodeData}
                                linkDataArray={linkData}
                            />
                        </div>
                    </Column>
                    
                    {modalIsOpen && modalContent && (
                        <Column lg={6} md={4} sm={4}>
                            <div className='node-modal-details' style={{ 
                                border: '1px solid #e0e0e0', padding: '20px', borderRadius: '8px', 
                                background: '#ffffff', height: '700px', overflowY: 'auto', 
                                boxShadow: '0 4px 8px rgba(0,0,0,0.1)'
                            }}>
                                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '15px', borderBottom: '1px solid #cccccc', paddingBottom: '10px' }}>
                                    <h4 style={{ margin: 0, fontWeight: '600', color: '#161616', maxWidth: '90%' }}>{modalContent.text}</h4>
                                    <Close size={24} onClick={closeModal} style={{ cursor: 'pointer', color: '#161616' }} aria-label="Close modal" />
                                </div>
                                <div style={{ fontSize: '14px', color: '#393939' }}>
                                    <p style={{ marginBottom: '8px' }}><strong>Instance ID:</strong> {modalContent.instance_id || 'N/A'}</p>
                                    <p style={{ marginBottom: '8px' }}><strong>Type:</strong> {modalContent.type || 'N/A'}</p>
                                    <p style={{ marginBottom: '15px' }}>
                                        <strong>Status:</strong>
                                        <span style={{
                                            padding: '4px 8px', borderRadius: '12px', color: 'white',
                                            backgroundColor: modalContent.is_active ? '#24A148' : '#DA1E28',
                                            marginLeft: '8px', fontSize: '12px', fontWeight: 'bold', textTransform: 'uppercase'
                                        }}>
                                            {modalContent.is_active ? 'Active' : 'Inactive'}
                                        </span>
                                    </p>
                                    {modalContent.details && Object.keys(modalContent.details).length > 0 && (
                                        <>
                                            <h5 style={{ marginTop: '20px', marginBottom: '10px', borderBottom: '1px solid #e0e0e0', paddingBottom: '5px', color: '#161616', fontWeight: '600' }}>
                                                Details:
                                            </h5>
                                            {Object.entries(modalContent.details).map(([key, value]) => (
                                                <div key={key} style={{ display: 'grid', gridTemplateColumns: 'minmax(120px, 1fr) 2fr', gap: '8px', marginBottom: '10px', paddingBottom: '5px', borderBottom: '1px dashed #f0f0f0' }}>
                                                    <p style={{ margin: 0, fontWeight: '500', textTransform: 'capitalize', color: '#525252' }}>{key.replace(/_/g, ' ')}:</p>
                                                    <p style={{ margin: 0 }}>{String(value) || 'N/A'}</p>
                                                </div>
                                            ))}
                                        </>
                                    )}
                                </div>
                            </div>
                        </Column>
                    )}
                </Grid>
            </div>
        </div>
    );
}