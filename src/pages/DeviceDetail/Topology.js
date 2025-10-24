import React from 'react';
import { Close } from '@carbon/icons-react'; // Pastikan @carbon/icons-react terinstal
import './TopologyModal.css'; // CSS khusus untuk modal ini

// Komponen ini menerima data node yang diklik dan fungsi untuk menutup modal
const TopologyDetailModal = ({ nodeData, onClose }) => {
    if (!nodeData) return null; // Jangan render apapun jika tidak ada data node

    // Fungsi untuk merender objek 'details' secara dinamis
    const renderNodeDetails = (details) => {
        if (!details || typeof details !== 'object' || Object.keys(details).length === 0) {
            return <p className="no-details-message">No additional details available.</p>;
        }
        return Object.entries(details).map(([key, value]) => (
            <div key={key} className="detail-row">
                <span className="detail-key">
                    {key.replace(/_/g, ' ').replace(/\b\w/g, char => char.toUpperCase())}:
                </span>
                <span className="detail-value">{String(value) || 'N/A'}</span>
            </div>
        ));
    };

    return (
        <div className="modal-overlay-custom" onClick={onClose}>
            <div className="modal-content-custom" onClick={(e) => e.stopPropagation()}>
                <button className="modal-close-button-custom" onClick={onClose} aria-label="Close modal">
                    <Close size={24} />
                </button>
                
                <h3 className="modal-title-custom">{nodeData.text || 'Node Details'}</h3>
                
                <div className="modal-body-custom">
                    <div className="main-info-section">
                        <div className="info-item">
                            <span className="info-label">Instance ID:</span>
                            <span className="info-value">{nodeData.instance_id || 'N/A'}</span>
                        </div>
                        <div className="info-item">
                            <span className="info-label">Type:</span>
                            <span className="info-value">{nodeData.type || 'N/A'}</span>
                        </div>
                        <div className="info-item">
                            <span className="info-label">Status:</span>
                            <span className={`info-status ${nodeData.is_active ? 'status-active-custom' : 'status-inactive-custom'}`}>
                                {nodeData.is_active ? 'Active' : 'Inactive'}
                            </span>
                        </div>
                    </div>

                    <hr className="modal-divider-custom" />
                    
                    <h4 className="details-header-custom">Additional Details:</h4>
                    <div className="details-grid">
                        {renderNodeDetails(nodeData.details)}
                    </div>
                </div>
            </div>
        </div>
    );
};

export default TopologyDetailModal;