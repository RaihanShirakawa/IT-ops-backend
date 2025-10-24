import React, { useEffect, useState } from "react";
import "./step3.css";
import "./_analysis-page.scss";
import axios from 'axios';
import Loading from '../../assets/loading.svg';
import { Tag } from "@carbon/react";

const Step3 = ({ fileUploaded }) => {
    const [selectedTag, setSelectedTag] = useState("External to Internal");
    const [selectedOption1, setSelectedOption1] = useState("");
    const [selectedOption2, setSelectedOption2] = useState("");
    const [showAnalysis, setShowAnalysis] = useState(false);
    const [showInsights, setShowInsights] = useState({});

    const [externalRegulations, setExternalRegulations] = useState([]);
    const [internalRegulations, setInternalRegulations] = useState([]);

    const [isFetchingExternalFinished, setIsFetchingExternalFinished] = useState(false);
    const [isFetchingInternalFinished, setIsFetchingInternalFinished] = useState(false);

    const [comparisonResult, setComparisonResult] = useState([]);
    const [isFetchLoading, setIsFetchLoading] = useState(false);

    useEffect(() => {
        setIsFetchingExternalFinished(false)
        setIsFetchingExternalFinished(false)
        const fetchExternalRegulations = async () => {
            try {
                const response = await axios.get(`${process.env.REACT_APP_API_URL}/list/external`);

                if (response.status === 200) {
                    console.log(response.data.data)
                    setExternalRegulations(response.data.data);
                    setIsFetchingExternalFinished(true);
                }
            } catch (error) {
                console.log("error", error);
            }
        };

        const fetchInternalRegulations = async () => {
            try {
                const response = await axios.get(`${process.env.REACT_APP_API_URL}/list/internal`);

                if (response.status === 200) {
                    console.log(response.data.data)
                    setInternalRegulations(response.data.data);
                    setIsFetchingInternalFinished(true);
                }
            } catch (error) {
                console.log("error", error);
            }
        };

        fetchExternalRegulations();
        fetchInternalRegulations();
    }, [])

    const handleTagClick = (tag) => {
        setSelectedTag(selectedTag === tag ? null : tag);
        setShowAnalysis(false);
    };

    const handleCompare = async (type) => {
        try {
            console.log("handle compare")
            setIsFetchLoading(true)
            var body = {
                doc_name1: selectedOption1,
                doc_type1: type
            }
            console.log(body)
            const response = await axios.post(`${process.env.REACT_APP_API_URL}/impact-analysis`, body);

            if (response.status === 200) {
                console.log(response.data);
                setComparisonResult(response.data);
                const newShowInsights = response.data.reduce((acc, _, index) => {
                    acc[index] = false;
                    return acc;
                }, {});
                setIsFetchLoading(false)
                setShowInsights(newShowInsights);
                setShowAnalysis(true)
            }
        } catch (error) {
            console.log(error);
        }
    };

    const handleToggleInsights = (index) => {
        setShowInsights(prevState => ({
            ...prevState,
            [index]: !prevState[index] // Toggle the boolean value
        }));
    };

    const CustomTag = ({ text, selected, onClick }) => (
        <div
            className={`custom-tag ${selected ? "selected" : ""}`}
            onClick={onClick}
        >
            {text}
        </div>
    );

    const formatContent = (content) => {
        console.log("formatContent called")
        return content.split('\\n\\n').map((paragraph, index) => (
            <p key={index} className="table-desc">
                {paragraph}
            </p>
        ));
    }

    return (
        <div className="">
            <div className="upload-document-container">
                <h2 className="blue-title-text">CHOOSE EXTERNAL REGULATION TO COMPARE FROM</h2>
                <div className="border"></div>
                <div className="button-container">
                    <CustomTag
                        text="External to Internal"
                        selected={selectedTag === "External to Internal"}
                        onClick={() => handleTagClick("External to Internal")}
                    />
                    <CustomTag
                        text="Internal to Internal"
                        selected={selectedTag === "Internal to Internal"}
                        onClick={() => handleTagClick("Internal to Internal")}
                    />
                </div>
                <div>
                    {selectedTag === "External to Internal" && (
                        <div>
                            {!isFetchingExternalFinished && (
                                <div style={{ display: 'flex', gap: '20px', marginTop: '2rem' }}>
                                    <img src={Loading} alt='Logo' style={{ width: 20, height: 'auto' }} />
                                    <h2 className='black-doc-upload-text'>Loading...</h2>
                                </div>
                            )}
                            {isFetchingExternalFinished && (
                                <div>
                                    <div className="dropdown-container" style={{ gap: "5vw" }}>
                                        <div className="dropdown-with-title">
                                            <label htmlFor="dropdown1" className="dropdown-title">External Regulation</label>
                                            <select
                                                id="dropdown1"
                                                value={selectedOption1}
                                                onChange={(e) => setSelectedOption1(e.target.value)}
                                                className="dropdown"
                                            >
                                                <option value="" disabled>Select regulation</option>
                                                {isFetchingExternalFinished &&
                                                    externalRegulations.map((regulation, index) => (
                                                        <option key={index} value={regulation}>
                                                            {regulation}
                                                        </option>
                                                    ))
                                                }
                                            </select>
                                        </div>
                                        <div className="dropdown-with-title">
                                            <label htmlFor="dropdown2" className="dropdown-title">Internal Regulation</label>
                                            <select
                                                id="dropdown2"
                                                value={selectedTag === "External to Internal" ? "" : selectedOption2}
                                                onChange={(e) => setSelectedOption2(e.target.value)}
                                                className="dropdown"
                                                disabled={true}
                                            // disabled={selectedTag === "External to internal"} // Disable when "External to internal" is selected
                                            >
                                                <option value="" disabled>Compared to All</option> {/* Placeholder text */}
                                            </select>
                                        </div>
                                    </div>
                                    <button
                                        className="compare-button"
                                        onClick={() => handleCompare("external")}
                                        style={{ marginTop: "1.5rem" }}
                                    >
                                        Compare
                                    </button>
                                </div>
                            )}

                        </div>

                    )}
                    {selectedTag === "Internal to Internal" && (
                        <div>
                            {!isFetchingExternalFinished && (
                                <div style={{ display: 'flex', gap: '20px', marginTop: '2rem' }}>
                                    <img src={Loading} alt='Logo' style={{ width: 20, height: 'auto' }} />
                                    <h2 className='black-doc-upload-text'>Loading...</h2>
                                </div>
                            )}
                            {isFetchingInternalFinished && (
                                <div>
                                    <div className="dropdown-container" style={{ gap: "5vw" }}>
                                        <div className="dropdown-with-title">
                                            <label htmlFor="dropdown1" className="dropdown-title">Internal Regulation</label>
                                            <select
                                                id="dropdown1"
                                                value={selectedOption1}
                                                onChange={(e) => setSelectedOption1(e.target.value)}
                                                className="dropdown"
                                            >
                                                <option value="" disabled>Select regulation</option>
                                                {isFetchingInternalFinished &&
                                                    internalRegulations.map((regulation, index) => (
                                                        <option key={index} value={regulation}>
                                                            {regulation}
                                                        </option>
                                                    ))
                                                }
                                            </select>
                                        </div>
                                        <div className="dropdown-with-title">
                                            <label htmlFor="dropdown2" className="dropdown-title">Internal Regulation</label>
                                            <select
                                                id="dropdown2"
                                                value={selectedTag === "Internal to Internal" ? "" : selectedOption2}
                                                onChange={(e) => setSelectedOption2(e.target.value)}
                                                className="dropdown"
                                                disabled={true}
                                            // disabled={selectedTag === "External to internal"} // Disable when "External to internal" is selected
                                            >
                                                <option value="" disabled>Compared to All</option> {/* Placeholder text */}
                                            </select>
                                        </div>
                                    </div>
                                    <button
                                        className="compare-button"
                                        onClick={() => handleCompare("internal")}
                                        style={{ marginTop: "1.5rem" }}
                                    >
                                        Compare
                                    </button>
                                </div>
                            )}
                        </div>
                    )}
                </div>
            </div>
            {isFetchLoading && (
                <div style={{ display: 'flex', justifyContent: 'space-around' }}>
                    <div style={{ display: 'flex', gap: '20px', marginTop: '2rem' }}>
                        <img src={Loading} alt='Logo' style={{ width: 20, height: 'auto' }} />
                        <h2 className='black-doc-upload-text'>Loading...</h2>
                    </div>
                </div>
            )}
            {!isFetchLoading && showAnalysis && (
                <div className="upload-document-container">
                    <h2 className="title">ANALYSIS RESULT</h2>
                    <div>
                        <div className="border" style={{ marginBottom: "1rem" }}></div>
                        {/* <div className="analysis-header" style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '1rem' }}>
                            <div className="header-content" style={{ display: 'flex', alignItems: 'center', width: '100%' }}>
                                <div className="circle-container">
                                    <img src={analysisImage} alt="Analysis Icon" className="analysis-image" />
                                </div>
                                <div className="header-text" style={{ flexGrow: 1, marginLeft: '1rem' }}>
                                    <h2 className="analysis-text">
                                        {selectedOption1}
                                    </h2>
                                    <div className="text-pair">
                                        <span className="t1">Compared to</span>
                                        <span className="t2" style={{ marginLeft: '5rem' }}>
                                            All internal regulation
                                        </span>
                                    </div>
                                </div>
                            </div>
                        </div> */}
                        <div>
                            {comparisonResult.map((item, index) => (
                                <div>
                                    <table className="comparison-table">
                                        <thead>
                                            <tr>
                                                <th style={{ borderRadius: "0.25rem 0rem 0rem 0.25rem" }}>Regulation File Name</th>
                                                <th style={{ borderRadius: "0rem" }}>Internal File Name</th>
                                                <th style={{ borderRadius: "0rem" }}>Indicator</th>
                                                <th style={{ borderRadius: "0rem 0.25rem 0.25rem 0rem" }}>Action Link</th>
                                            </tr>
                                        </thead>
                                        <tbody>
                                            <tr>
                                                <td>
                                                    <p className="table-p">{item.FILENAME1}</p>
                                                </td>
                                                <td>
                                                    <p className="table-p">{item.FILENAME2}</p>
                                                </td>
                                                <td>
                                                    {Object.entries(item.SUMMARY_ANALYSIS).map(([key, value]) => (
                                                        <p className="table-p">
                                                            <span className="status-conflicted" style={{color: 'black'}}>{key}:</span> {value} passages
                                                        </p>
                                                    ))}
                                                </td>
                                                <td>
                                                    <p className="table-link" onClick={() => handleToggleInsights(index)}>Expand link</p> {/* Updated */}
                                                </td>
                                            </tr>
                                        </tbody>
                                    </table>
                                    {showInsights[index] && (
                                        item["ANALYSIS"].map((analysis, index) => (
                                            <div>
                                            <div className="border" style={{ marginBottom: "1rem" }}></div>
                                            <table className="insights-table">
                                                <thead>
                                                    <tr>
                                                        <th style={{ borderRadius: "0.25rem 0rem 0rem 0.25rem", width: '800px' }}>
                                                            Regulation to Compare
                                                        </th>
                                                        <th style={{ borderRadius: "0rem", width: '250px' }}>Indicator</th>
                                                        <th style={{ borderRadius: "0rem 0.25rem 0.25rem 0rem" }}>Insight</th>
                                                    </tr>
                                                </thead>
                                                <tbody>
                                                    <tr>
                                                        <td style={{ width: "25rem", display: 'flex', flexDirection: 'column', width: '40vw' }}>
                                                            <p className="regulation-table-title">External</p>
                                                            <p className="regulation-table-law">{analysis.DOC_NAME1}</p>
                                                            <p className="table-desc" style={{ margin: 0, whiteSpace: 'pre-line' }}>
                                                                {formatContent(analysis.DOC_CONTENT1)}
                                                            </p>
    
                                                            <p className="regulation-table-title" style={{ marginTop: '1rem' }}>Internal</p>
                                                            <p className="regulation-table-law">{analysis.DOC_NAME2}</p>
                                                            <p className="table-desc" style={{ margin: 0, overflow: 'hidden' }} dangerouslySetInnerHTML={{ __html: analysis.DOC_CONTENT2 }}></p>
                                                        </td>
                                                        <td>
                                                            <Tag type='red' key={`${index}`}>
                                                                {analysis.ALIGNMENT}
                                                            </Tag>
                                                        </td>
                                                        <td>
                                                            <p className="table-desc">{analysis.ANALYSIS}</p>
                                                        </td>
                                                    </tr>
                                                </tbody>
                                            </table>
                                        </div>
                                        ))
                                        
                                    )}
                                </div>
                            ))}
                            <div className="border" style={{ marginBottom: "1rem" }}></div>
                        </div>
                    </div>

                </div>
            )}
        </div>
    );
};

export default Step3; 