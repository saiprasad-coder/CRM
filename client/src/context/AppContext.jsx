import { createContext, useContext, useState, useEffect } from 'react';
import { authApi, analysisApi } from '../api/crm';

const AppContext = createContext();

export const AppProvider = ({ children }) => {
    const [user, setUser] = useState(null);
    const [loadingAuth, setLoadingAuth] = useState(true);
    const [analysisData, setAnalysisData] = useState([]);
    const [reps, setReps] = useState([]);
    const [loadingData, setLoadingData] = useState(false);
    const [error, setError] = useState(null);

    // Initialize Auth
    useEffect(() => {
        const checkAuth = async () => {
            const token = localStorage.getItem('crm_token');
            if (token) {
                try {
                    const u = await authApi.getMe();
                    setUser(u);
                } catch (err) {
                    console.error('Invalid token', err);
                    localStorage.removeItem('crm_token');
                }
            }
            setLoadingAuth(false);
        };
        checkAuth();
    }, []);

    const login = async (email, password) => {
        try {
            const data = await authApi.login(email, password);
            localStorage.setItem('crm_token', data.token);
            setUser(data.user);
            return { success: true };
        } catch (err) {
            return { success: false, error: err.response?.data?.error || 'Login failed' };
        }
    };

    const logout = () => {
        localStorage.removeItem('crm_token');
        setUser(null);
        setAnalysisData([]);
    };

    const fetchAnalysis = async () => {
        setLoadingData(true);
        setError(null);
        try {
            const [analysisRes, repsRes] = await Promise.all([
                analysisApi.getFullAnalysis(),
                analysisApi.getReps()
            ]);

            if (analysisRes.success) setAnalysisData(analysisRes.data);
            if (repsRes.success) setReps(repsRes.data);
        } catch (err) {
            console.error('Data fetch failed:', err);
            setError('Failed to fetch CRM intelligence data');
        } finally {
            setLoadingData(false);
        }
    };

    const addCustomerData = async (leadData, dealData) => {
        try {
            // 1. Create Lead
            const leadRes = await analysisApi.createLead(leadData);
            if (!leadRes.success) throw new Error('Failed to create lead');

            // 2. Create Deal connected to the Lead
            if (dealData) {
                const newDealData = {
                    ...dealData,
                    leadId: leadRes.data.id
                };
                const dealRes = await analysisApi.createDeal(newDealData);
                if (!dealRes.success) throw new Error('Failed to create deal');
            }

            // 3. Refresh global analysis data intelligently
            await fetchAnalysis();
            return { success: true };
        } catch (err) {
            console.error('Add customer failed:', err);
            return { success: false, error: err.message || 'Failed to add customer data' };
        }
    };

    const updateCustomerData = async (leadId, leadData, dealId, dealData) => {
        try {
            await analysisApi.updateLead(leadId, leadData);
            if (dealId && dealData) {
                await analysisApi.updateDeal(dealId, dealData);
            }
            await fetchAnalysis();
            return { success: true };
        } catch (err) {
            console.error('Update customer failed:', err);
            return { success: false, error: err.message || 'Failed to update customer data' };
        }
    };

    const deleteCustomerData = async (leadId) => {
        try {
            await analysisApi.deleteLead(leadId);
            await fetchAnalysis();
            return { success: true };
        } catch (err) {
            console.error('Delete customer failed:', err);
            return { success: false, error: err.message || 'Failed to delete customer' };
        }
    };

    return (
        <AppContext.Provider
            value={{
                user,
                loadingAuth,
                login,
                logout,
                analysisData,
                loadingData,
                reps,
                error,
                fetchAnalysis,
                addCustomerData,
                updateCustomerData,
                deleteCustomerData
            }}
        >
            {children}
        </AppContext.Provider>
    );
};

export const useAppContext = () => useContext(AppContext);
