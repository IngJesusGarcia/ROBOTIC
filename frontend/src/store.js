import { create } from 'zustand';
import api from './api';

const useSchoolStore = create((set, get) => ({
    groups: [],
    selectedGroup: null,
    selectedPeriod: null,
    selectedParcial: null,
    loading: false,
    error: null,

    fetchGroups: async () => {
        set({ loading: true });
        try {
            const resp = await api.get('/grupos');
            set({ groups: resp.data, loading: false });
        } catch (err) {
            set({ error: err.message, loading: false });
        }
    },

    setSelectedGroup: (group) => set({ selectedGroup: group, selectedPeriod: null, selectedParcial: null }),
    setSelectedPeriod: (period) => set({ selectedPeriod: period, selectedParcial: null }),
    setSelectedParcial: (parcial) => set({ selectedParcial: parcial }),
}));

export default useSchoolStore;
