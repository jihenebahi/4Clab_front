// src/components/crm/SessionSelectionModal.js
import React, { useState, useEffect } from 'react';
import { getSessionsDisponiblesBatch } from '../../services/infoCentre/session_formation_service.js';

const SessionSelectionModal = ({ isOpen, onClose, onConfirm, formations, prospectNom }) => {
    const [sessionsData, setSessionsData] = useState({});
    const [loading, setLoading] = useState(true);
    const [selectedSessions, setSelectedSessions] = useState({});
    const [errors, setErrors] = useState({});

    useEffect(() => {
        if (isOpen && formations && formations.length > 0) {
            loadSessions();
        }
    }, [isOpen, formations]);

    const loadSessions = async () => {
        setLoading(true);
        try {
            const formationIds = formations.map(f => f.id);
            const data = await getSessionsDisponiblesBatch(formationIds);
            setSessionsData(data);
            
            // Initialiser les sélections
            const initialSelected = {};
            formations.forEach(f => {
                const sessions = data[f.id] || [];
                if (sessions.length > 0) {
                    initialSelected[f.id] = sessions[0].id;
                }
            });
            setSelectedSessions(initialSelected);
        } catch (error) {
            console.error('Erreur chargement sessions:', error);
        } finally {
            setLoading(false);
        }
    };

    const handleSessionChange = (formationId, sessionId) => {
        setSelectedSessions(prev => ({ ...prev, [formationId]: sessionId }));
        setErrors(prev => ({ ...prev, [formationId]: null }));
    };

    const handleConfirm = () => {
        // Vérifier que toutes les formations ont une session sélectionnée
        const newErrors = {};
        formations.forEach(f => {
            if (!selectedSessions[f.id]) {
                newErrors[f.id] = 'Veuillez sélectionner une session';
            }
        });

        if (Object.keys(newErrors).length > 0) {
            setErrors(newErrors);
            return;
        }

        const formationsWithSessions = formations.map(f => ({
            formation_id: f.id,
            session_id: selectedSessions[f.id]
        }));

        onConfirm(formationsWithSessions);
    };

    if (!isOpen) return null;

    return (
        <div className="modal-overlay show" onClick={onClose}>
            <div className="modal-session-selection" onClick={e => e.stopPropagation()}>
                <div className="modal-header">
                    <h2>
                        <i className="fa-solid fa-calendar-alt"></i>
                        Sélectionner les sessions
                    </h2>
                    <button className="modal-close" onClick={onClose}>
                        <i className="fa-solid fa-xmark"></i>
                    </button>
                </div>

                <div className="modal-body">
                    <div className="session-selection-info">
                        <i className="fa-solid fa-info-circle"></i>
                        <span>Pour chaque formation, sélectionnez la session à laquelle {prospectNom} sera inscrit(e).</span>
                    </div>

                    {loading ? (
                        <div className="session-loading">
                            <i className="fa-solid fa-spinner fa-spin"></i>
                            <p>Chargement des sessions disponibles...</p>
                        </div>
                    ) : (
                        <div className="session-forms-list">
                            {formations.map(formation => {
                                const sessions = sessionsData[formation.id] || [];
                                const hasError = errors[formation.id];
                                
                                return (
                                    <div key={formation.id} className="session-formation-card">
                                        <div className="session-formation-header">
                                            <i className="fa-solid fa-graduation-cap"></i>
                                            <span className="session-formation-name">{formation.label}</span>
                                            <span className="session-formation-duree">{formation.duree}</span>
                                        </div>
                                        
                                        <div className={`session-select-group ${hasError ? 'has-error' : ''}`}>
                                            <label>
                                                <i className="fa-solid fa-calendar-week"></i>
                                                Session
                                            </label>
                                            <select
                                                value={selectedSessions[formation.id] || ''}
                                                onChange={(e) => handleSessionChange(formation.id, parseInt(e.target.value))}
                                                className={hasError ? 'error-border' : ''}
                                            >
                                                <option value="">-- Sélectionner une session --</option>
                                                {sessions.map(session => (
                                                    <option key={session.id} value={session.id}>
                                                        {session.intitule_session} - {session.date_debut} → {session.date_fin}
                                                        {session.mode_display && ` (${session.mode_display})`}
                                                    </option>
                                                ))}
                                            </select>
                                            {hasError && <span className="error-message">{hasError}</span>}
                                            {sessions.length === 0 && (
                                                <div className="no-session-warning">
                                                    <i className="fa-solid fa-triangle-exclamation"></i>
                                                    Aucune session disponible pour cette formation
                                                </div>
                                            )}
                                        </div>
                                    </div>
                                );
                            })}
                        </div>
                    )}
                </div>

                <div className="modal-footer">
                    <button className="btn btn-cancel" onClick={onClose}>
                        Annuler
                    </button>
                    <button 
                        className="btn btn-confirm" 
                        onClick={handleConfirm}
                        disabled={loading}
                    >
                        <i className="fa-solid fa-check"></i>
                        Confirmer les sessions
                    </button>
                </div>
            </div>
        </div>
    );
};

export default SessionSelectionModal;