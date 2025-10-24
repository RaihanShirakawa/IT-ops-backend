import React, { useState, useEffect } from 'react';
import { Pagination } from '@mui/material';
import "./_device-analysis.scss";
import Footer from '../../components/Footer/Footer';
import FocalPoint from './img/Front Banner with Text.svg';
import AnalysisNavbar from '../../../src/components/Navbar/AnalysisNavbar';
import { useLocation } from 'react-router-dom';
import { Loading } from '@carbon/react';

const DeviceAnalysis = () => {
    const location = useLocation();
    const queryParams = new URLSearchParams(location.search);
    const type = queryParams.get('type');

    const [currentPage, setCurrentPage] = useState(1);
    const itemsPerPage = 10;
    const [isLoading, setIsLoading] = useState(true);
    const [currentItems, setCurrentItems] = useState([]);
    const [totalPages, setTotalPages] = useState(1);

    const handleChange = (event, value) => {
        setCurrentPage(value);
    };

    useEffect(() => {
        const fetchData = async () => {
            setIsLoading(true);
            try {
                // console.log("API URL from .env:", process.env.REACT_APP_API_URL);
                const response = await fetch(`${process.env.REACT_APP_API_URL}/devices-table?type=${type}`);
                const data = await response.json();

                if (Array.isArray(data.predictions)) {
                    const deviceData = data.predictions.flatMap(prediction => prediction.values);

                    const totalItems = deviceData.length;
                    setTotalPages(Math.ceil(totalItems / itemsPerPage));

                    const indexOfLastItem = currentPage * itemsPerPage;
                    const indexOfFirstItem = indexOfLastItem - itemsPerPage;
                    setCurrentItems(deviceData.slice(indexOfFirstItem, indexOfLastItem));
                } else {
                    console.error("API response is not in the expected format:", data);
                }
            } catch (error) {
                console.error("Error fetching data:", error);
            }
            setIsLoading(false);
        };

        fetchData();
    }, [currentPage, itemsPerPage, type]);

    return (
        <div>
            <AnalysisNavbar title="IT & Operations" />
            <div style={{ position: 'relative', marginTop: '6rem' }}>
                <img src={FocalPoint} alt="Focal Point" style={{ width: '100%' }} />
            </div>
            <div className='container' style={{ marginTop: '3rem' }}>
                <div className='table-information'>
                    <h3 className='info-title'>LIST OF COMPROMISED DEVICES</h3>
                    <p className='info-date'>As of today, 24 September 2024</p>
                    <div className='divider'></div>
                </div>

                {isLoading && (
                    <div style={{
                        display: 'flex', justifyItems: 'center', alignItems: 'center', justifyContent: 'center',
                        height: '100%', width: '100%'
                    }}>
                        <Loading className={'some-class'} withOverlay={false} />
                    </div>
                )}

                {!isLoading && currentItems && currentItems.length > 0 && (
                    <div>
                        <table className='device-table'>
                            <thead>
                                <tr>
                                    <th>Last Maintenance</th>
                                    <th>Device</th>
                                    <th>IP Address</th>
                                    <th>Instance Name</th>
                                    <th>Tagging</th>
                                    <th>Action Link</th>
                                </tr>
                            </thead>
                            <tbody>
                                {currentItems.map((item, index) => (
                                    <tr key={index}>
                                        <td>{item.LAST_MAINTENANCE}</td>
                                        <td>{item.HOSTNAME}</td>
                                        <td>{item.IPADDRESS}</td>
                                        <td className="instancename">{item.INSTANCENAME}</td>
                                        {/* <td>{item.INSTANCENAME}</td> */}
                                        <td>
                                            <span className={`tag ${item.MONITOR === "yes" ? 'monitored' : 'unmonitored'}`}>
                                                {item.MONITOR === "yes" ? 'Monitored' : 'Unmonitored'}
                                            </span>
                                        </td>
                                        <td>
                                            <a href={`/device-detail?device_name=${encodeURIComponent(item.HOSTNAME)}`} className="action-link">
                                                View topology <br /> relationship
                                            </a>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                        <div className="pagination-container">
                            <Pagination
                                count={totalPages}
                                page={currentPage}
                                onChange={handleChange}
                                color="primary"
                                variant="outlined"
                                shape="rounded"
                            />
                        </div>
                    </div>
                )}
            </div>
            <Footer />
        </div>
    );
};

export default DeviceAnalysis;