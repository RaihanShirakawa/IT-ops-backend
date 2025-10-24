import './_analysis-page.scss';
import Doc from '../../assets/upload.png';
import PDF from '../../assets/pdf.png';
import Trash from '../../assets/trash.svg';
import DocIcon from '../../assets/doc-icon.png';
import Loading from '../../assets/loading.svg';
import { useState, useEffect } from 'react';
import axios from 'axios';
import { Tag } from '@carbon/react';
import './Step2.css';
import './_analysis-page.scss';

function Step2() {
    const [internalUploadedFiles, setinternalUploadedFiles] = useState([]);
    const [errorMessage, setErrorMessage] = useState([]);
    const [documentsData, setDocumentsData] = useState([]);
    const [isLoading, setIsLoading] = useState(false);
    const [isFileSendToUploadLoading, setFileSendToUploadLoading] = useState(false);
    const [isFileSendToUploadSuccess, setisFileSendToUploadSuccess] = useState(false);
    const [showInsights, setShowInsights] = useState({});

    useEffect(() => {
        const fetchData = async () => {
            try {
                setIsLoading(true);
                const response = await axios.get(`${process.env.REACT_APP_API_URL}/internal/overview`);

                if (response.status === 200) {
                    console.log(response.data);
                    setDocumentsData(response.data);
                    const newShowInsights = response.data.reduce((acc, _, index) => {
                        acc[index] = false;
                        return acc;
                    }, {});
                    setShowInsights(newShowInsights);
                    setIsLoading(false);
                }
            } catch (error) {
                console.log("error", error);
            }
        };

        fetchData();
    }, []);

    const handleInternalFileChange = async (event) => {
        event.preventDefault();
        console.log('handle file change')
        const file = event.target.files[0];
        if (file) {
            const sizeInMB = (file.size / 1048576).toFixed(2);
            if (sizeInMB > 10) {
                setErrorMessage('File is too big');
            } else {
                const formData = new FormData();
                formData.append('file', file);

                try {
                    const response = await axios.post(`${process.env.REACT_APP_API_URL}/upload`, formData, {
                        headers: {
                            'Content-Type': 'multipart/form-data'
                        }
                    });

                    if (response.status === 200) {
                        event.preventDefault();
                        console.log(response.data)
                        var fileInfo = {
                            name: response.data.fileName,
                            size: sizeInMB
                        }
                        setinternalUploadedFiles((prevFiles) => [...prevFiles, fileInfo]);
                    }
                } catch (error) {
                    console.log('error')
                    event.preventDefault();
                }
            }
        }
    };

    const handleToggleInsights = (index) => {
        setShowInsights(prevState => ({
            ...prevState,
            [index]: !prevState[index] // Toggle the boolean value
        }));
    };

    const removeFile = (fileNameToRemove) => {
        setinternalUploadedFiles((prevFiles) =>
            prevFiles.filter((file) => file.name !== fileNameToRemove)
        );
    };

    const viewDocument = (filePath) => {
        const url = `${process.env.REACT_APP_WX_URL}/pdf_viewer/` + filePath.substring(6);
        window.open(url, '_blank');
    };

    const uploadFile = async (event) => {
        try {
            setFileSendToUploadLoading(true)

            const body = {
                documentList: internalUploadedFiles
            };
            console.log(body);

            const response = await axios.post(`${process.env.REACT_APP_API_URL}/upload-internal`, body);
            if (response.status === 200) {
                console.log(response.data)
                setisFileSendToUploadSuccess(true)
            } else {
                console.log("error")
                console.log(response.data)
            }
            setFileSendToUploadLoading(false)
        } catch (error) {
            event.preventDefault();
            console.log(error)
        }
    }

    return (
        <div>
            <div className='upload-document-container'>
                <h2 className='blue-title-text'>INTERNAL REGULATION DOCUMENT LIST</h2>
                <div style={{ height: '1px', background: 'var(--Border-border-subtle-00, #E0E0E0)' }}></div>
                <div style={{ marginTop: '1rem', display: 'flex', justifyContent: 'space-between' }}>
                    <div style={{ display: 'flex' }}>
                        <img src={Doc} alt='Logo' style={{ width: 80, height: 'auto' }} />
                        <div style={{ marginLeft: '2rem', marginTop: '0.5rem' }}>
                            <div style={{ display: 'flex', gap: '15px', marginBottom: '0.5rem' }}>
                                <h2 className='black-doc-upload-text' style={{ marginTop: '5px' }}>Upload New Document</h2>
                                <Tag type='blue' size="sm" key={"blue"}>
                                    {'Optional'}
                                </Tag>
                            </div>
                            <p className='secondary-text'>Format file .pdf with maximum size of 10 MB</p>
                        </div>
                    </div>
                    <div>
                        <input
                            type='file'
                            id='file-upload-internal'
                            style={{ display: 'none' }}
                            onChange={handleInternalFileChange}
                        />
                        {internalUploadedFiles.length === 0 && (
                            <button
                                className='upload-button-init'
                                onClick={() => document.getElementById('file-upload-internal').click()}
                            >
                                + Add New
                            </button>
                        )}
                    </div>
                </div>
                {
                    internalUploadedFiles.length > 0 && (
                        <div>
                            {internalUploadedFiles.map((file, index) => (
                                <div
                                    key={index}
                                    className='uploaded-file-container'
                                    style={{
                                        display: 'flex',
                                        justifyContent: 'space-between',
                                        marginBottom: '1rem',
                                    }}
                                >
                                    <div style={{ display: 'flex' }}>
                                        <img src={PDF} alt='PDF Icon' style={{ width: 70, height: 80 }} />
                                        <div style={{ marginLeft: '2rem', marginTop: '0.5rem' }}>
                                            <h2 className='black-doc-upload-text'>{file.name}</h2>
                                            <p className='secondary-text'>{file.size} MB</p>
                                        </div>
                                    </div>
                                    <div style={{ marginTop: '1rem', display: 'flex' }}>
                                        <button
                                            onClick={() => removeFile(file.name)}
                                            style={{ border: '0px', background: 'transparent' }}
                                        >
                                            <img src={Trash} alt='Trash Icon' style={{ width: 60, height: 60 }} />
                                        </button>
                                    </div>
                                </div>
                            ))}
                            <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: '2rem' }}>
                                <h2 className='black-doc-upload-text' style={{ fontSize: '16px' }}>Save the document first to get the overview.</h2>
                                <div style={{ display: 'flex', justifyContent: 'space-between', gap: '3rem' }}>
                                    <button
                                        className='start-button'
                                        onClick={uploadFile}
                                    >
                                        Save
                                    </button>
                                </div>
                            </div>
                            <div>
                                {isFileSendToUploadLoading && (
                                    <div style={{ display: 'flex', gap: '20px' }}>
                                        <img src={Loading} alt='Logo' style={{ width: 20, height: 'auto' }} />
                                        <h2 className='black-doc-upload-text'>File uploading...</h2>
                                    </div>
                                )}
                                {isFileSendToUploadSuccess && (
                                    <div style={{ display: 'flex', gap: '20px' }}>
                                        <h2 className='black-doc-upload-text' style={{ color: 'green' }}>Upload success</h2>
                                    </div>
                                )}
                            </div>
                        </div>

                    )
                }
            </div>


            <div className='upload-document-container'>
                <h2 className='blue-title-text' style={{ marginBottom: '1rem' }}>REGULATION OVERVIEW</h2>
                {
                    isLoading && (
                        <div style={{ display: 'flex', gap: '20px' }}>
                            <img src={Loading} alt='Logo' style={{ width: 20, height: 'auto' }} />
                            <h2 className='black-doc-upload-text'>Loading...</h2>
                        </div>
                    )
                }
                {documentsData.map((item, index) => (
                    <div style={{ marginBottom: '2rem' }}>
                        <div style={{ height: '1px', background: 'var(--Border-border-subtle-00, #E0E0E0)' }}></div>
                        <div style={{ justifyContent: 'space-between', display: 'flex' }}>
                            <div style={{ display: 'flex', marginTop: '1.5rem' }}>
                                <img src={DocIcon} alt='Logo' style={{ width: 80, height: 80 }} />
                                <div style={{ marginLeft: '2rem', marginTop: '0.5rem' }}>
                                    <h2 className='black-doc-upload-text'>{item.NAME}</h2>
                                    <div style={{ marginTop: '0.5rem', fontWeight: 'Bold' }}>
                                        <p className='result-small-title'>Effective Date <span className='result-small-text'>{item.EFFECTIVE_DATE}</span></p>
                                        <p className='result-small-title'>Version <span className='result-small-text'>{item.VERSION}</span></p>
                                        <p className='result-small-title'>Edition <span className='result-small-text'>{item.EDITION}</span></p>
                                        <p className='result-small-title'>Approved By <span className='result-small-text'>{item.APPROVAL}</span></p>
                                    </div>
                                    <div style={{ display: 'flex', gap: '20px' }}>
                                        <button
                                            className='upload-button-init'
                                            onClick={() => viewDocument(`${item.FILENAME}`)}
                                        >
                                            View Document
                                        </button>
                                        <button
                                            className='upload-button-init'
                                            onClick={() => handleToggleInsights(index)}
                                        >
                                            Show Insights
                                        </button>
                                    </div>
                                </div>
                            </div>
                        </div>
                        {showInsights[index] && (
                            <div>
                                <table className='step1-table'>
                                    <thead>
                                        <tr>
                                            <th style={{ borderRadius: '0.25rem 0rem 0rem 0.25rem', width: '100px' }}>
                                                Page Number
                                            </th>
                                            <th style={{ borderRadius: '0rem' }}>Summary</th>
                                            <th style={{ borderRadius: '0rem', width: '250px' }}>Keyword Tagging</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {item["CHUNKS"].map((chunk, index) => (
                                            <tr key={chunk.id}
                                                className={index % 2 === 0 ? "even-row" : "odd-row"}>
                                                <td>
                                                    <p className='table-p-bold'>{chunk.PAGE_NUMBER}</p>
                                                </td>
                                                <td>
                                                    <p className='table-p' dangerouslySetInnerHTML={{ __html: chunk.CHUNK }}></p>
                                                </td>
                                                <td>
                                                    {chunk["ENTITY"].map((keyword, index) => (
                                                        <Tag type='blue' key={`2-chunk-${keyword}-${index}`}>
                                                            {keyword}
                                                        </Tag>
                                                    ))}
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        )}
                    </div>
                ))}
            </div>
        </div>
    );
}

export default Step2;
