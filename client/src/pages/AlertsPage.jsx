import React, { useState, useEffect } from 'react';
import { api } from '../services/api';
import AlertsList from '../components/AlertsList';
import IncidentsList from '../components/IncidentsList';
import { Bell, Plus, Filter, ShieldAlert, Activity, AlertTriangle } from 'lucide-react';

export default function AlertsPage() {
  const [activeView, setActiveView] = useState('incidents'); // 'incidents' | 'rules'
  const [incidents, setIncidents] = useState([]);
  const [alerts, setAlerts] = useState([]);
  const [servers, setServers] = useState([]);
  const [statusFilter, setStatusFilter] = useState('');
  const [isLoading, setIsLoading] = useState(true);

  // New Rule Modal
  const [showRuleModal, setShowRuleModal] = useState(false);
  const [ruleName, setRuleName] = useState('');
  const [ruleMetric, setRuleMetric] = useState('cpu');
  const [ruleThreshold, setRuleThreshold] = useState(85);
  const [ruleSeverity, setRuleSeverity] = useState('warning');
  const [ruleServerId, setRuleServerId] = useState('');
  const [isCreatingRule, setIsCreatingRule] = useState(false);

  const fetchIncidentsAndAlerts = async () => {
    setIsLoading(true);
    try {
      const params = {};
      if (statusFilter) params.status = statusFilter;

      const [incidentsRes, alertsRes] = await Promise.all([
        api.getIncidents(params),
        api.getAlerts(statusFilter || undefined)
      ]);

      setIncidents(incidentsRes?.data?.incidents || []);
      setAlerts(alertsRes?.data || []);
    } catch (err) {
      console.error(err);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchIncidentsAndAlerts();
    api.getServers().then((res) => setServers(res.data || [])).catch(() => {});
  }, [statusFilter]);

  const handleAcknowledgeIncident = async (id) => {
    try {
      await api.acknowledgeIncident(id);
      fetchIncidentsAndAlerts();
    } catch (err) {
      console.error('Failed to acknowledge incident:', err);
    }
  };

  const handleResolveIncident = async (id) => {
    try {
      await api.resolveIncident(id);
      fetchIncidentsAndAlerts();
    } catch (err) {
      console.error('Failed to resolve incident:', err);
    }
  };

  const handleCreateRule = async (e) => {
    e.preventDefault();
    setIsCreatingRule(true);
    try {
      await api.createAlertRule({
        name: ruleName,
        metricType: ruleMetric,
        threshold: parseFloat(ruleThreshold),
        severity: ruleSeverity,
        serverId: ruleServerId || null
      });
      setShowRuleModal(false);
      setRuleName('');
      fetchIncidentsAndAlerts();
    } catch (err) {
      alert(`Rule creation failed: ${err.message}`);
    } finally {
      setIsCreatingRule(false);
    }
  };

  const handleAcknowledgeAlert = async (alertId) => {
    try {
      await api.acknowledgeAlert(alertId);
      fetchIncidentsAndAlerts();
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header & Controls */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-lg font-semibold text-fg tracking-tight">Alerts &amp; Incidents</h2>
          <p className="text-xs sm:text-sm text-fg-secondary mt-0.5">
            Real-time threshold evaluations for CPU, memory, storage, and host reachability.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {/* View Mode Toggle */}
          <div className="flex items-center gap-0.5 bg-subtle border border-line p-1 rounded-md text-xs">
            <button
              type="button"
              onClick={() => setActiveView('incidents')}
              className={`px-3 py-1 rounded font-medium whitespace-nowrap transition-colors ${
                activeView === 'incidents'
                  ? 'bg-surface text-fg border border-line shadow-surface'
                  : 'text-fg-secondary hover:text-fg border border-transparent'
              }`}
            >
              Incidents ({incidents.length})
            </button>
            <button
              type="button"
              onClick={() => setActiveView('rules')}
              className={`px-3 py-1 rounded font-medium whitespace-nowrap transition-colors ${
                activeView === 'rules'
                  ? 'bg-surface text-fg border border-line shadow-surface'
                  : 'text-fg-secondary hover:text-fg border border-transparent'
              }`}
            >
              Alerts ({alerts.length})
            </button>
          </div>

          {/* Status Filter */}
          <div className="flex items-center gap-0.5 bg-subtle border border-line p-1 rounded-md text-xs">
            {[
              { id: '', label: 'All' },
              { id: 'active', label: 'Active' },
              { id: 'resolved', label: 'Resolved' },
            ].map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => setStatusFilter(item.id)}
                className={`px-2.5 py-1 rounded font-medium whitespace-nowrap transition-colors ${
                  statusFilter === item.id
                    ? 'bg-surface text-fg border border-line shadow-surface'
                    : 'text-fg-secondary hover:text-fg border border-transparent'
                }`}
              >
                {item.label}
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={() => setShowRuleModal(true)}
            className="h-9 flex items-center gap-1.5 px-3.5 rounded-md bg-primary text-primary-fg hover:opacity-90 text-xs font-medium shadow-surface transition-opacity shrink-0 ml-auto sm:ml-0"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Create Rule</span>
          </button>
        </div>
      </div>

      {/* Incident / Alert List */}
      {isLoading ? (
        <div className="py-12 text-center text-xs text-fg-secondary">Loading incident and alert data...</div>
      ) : activeView === 'incidents' ? (
        <IncidentsList
          incidents={incidents}
          onAcknowledge={handleAcknowledgeIncident}
          onResolve={handleResolveIncident}
        />
      ) : (
        <AlertsList alerts={alerts} onAcknowledge={handleAcknowledgeAlert} />
      )}

      {/* New Rule Modal */}
      {showRuleModal && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-canvas border border-line rounded-2xl p-6 w-full max-w-md shadow-2xl space-y-4">
            <div className="flex items-center gap-2 border-b border-line pb-3">
              <ShieldAlert className="w-4 h-4 text-brand-400" />
              <h3 className="text-sm font-semibold text-fg">Create Threshold Alert Rule</h3>
            </div>

            <form onSubmit={handleCreateRule} className="space-y-4 text-xs">
              <div>
                <label className="block text-fg-secondary font-medium mb-1">Rule Name</label>
                <input
                  type="text"
                  required
                  value={ruleName}
                  onChange={(e) => setRuleName(e.target.value)}
                  placeholder="e.g. High CPU Alert"
                  className="w-full px-3 py-2 bg-subtle border border-line rounded-lg text-fg placeholder-fg-muted focus:outline-none focus:border-brand-500"
                />
              </div>

              <div>
                <label className="block text-fg-secondary font-medium mb-1">Target Server (Optional)</label>
                <select
                  value={ruleServerId}
                  onChange={(e) => setRuleServerId(e.target.value)}
                  className="w-full px-3 py-2 bg-subtle border border-line rounded-lg text-fg focus:outline-none focus:border-brand-500 font-mono"
                >
                  <option value="">Apply to All Monitored Servers</option>
                  {servers.map((s) => (
                    <option key={s._id} value={s._id}>
                      {s.name} ({s.hostname})
                    </option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-fg-secondary font-medium mb-1">Metric Type</label>
                  <select
                    value={ruleMetric}
                    onChange={(e) => setRuleMetric(e.target.value)}
                    className="w-full px-3 py-2 bg-subtle border border-line rounded-lg text-fg focus:outline-none focus:border-brand-500 font-mono"
                  >
                    <option value="cpu">CPU Usage (%)</option>
                    <option value="memory">Memory Usage (%)</option>
                    <option value="disk">Disk Usage (%)</option>
                  </select>
                </div>

                <div>
                  <label className="block text-fg-secondary font-medium mb-1">Threshold (%)</label>
                  <input
                    type="number"
                    required
                    min={1}
                    max={100}
                    value={ruleThreshold}
                    onChange={(e) => setRuleThreshold(e.target.value)}
                    className="w-full px-3 py-2 bg-subtle border border-line rounded-lg text-fg font-mono focus:outline-none focus:border-brand-500"
                  />
                </div>
              </div>

              <div>
                <label className="block text-fg-secondary font-medium mb-1">Severity</label>
                <select
                  value={ruleSeverity}
                  onChange={(e) => setRuleSeverity(e.target.value)}
                  className="w-full px-3 py-2 bg-subtle border border-line rounded-lg text-fg focus:outline-none focus:border-brand-500 font-mono"
                >
                  <option value="warning">Warning</option>
                  <option value="critical">Critical</option>
                  <option value="info">Info</option>
                </select>
              </div>

              <div className="flex items-center justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowRuleModal(false)}
                  className="px-3 py-1.5 rounded-lg text-fg-secondary hover:text-fg"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isCreatingRule}
                  className="px-4 py-2 rounded-xl bg-primary hover:opacity-90 text-primary-fg font-semibold shadow-md"
                >
                  {isCreatingRule ? 'Creating...' : 'Save Rule'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
