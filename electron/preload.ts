import { contextBridge, ipcRenderer } from 'electron'

// ─── Helper to create IPC invoker ────────────────────────────────────────────
function invoke(channel: string) {
  return (...args: any[]) => ipcRenderer.invoke(channel, ...args)
}

// ─── Expose API to renderer ───────────────────────────────────────────────────
contextBridge.exposeInMainWorld('api', {
  auth: {
    login: invoke('auth:login'),
    logout: invoke('auth:logout'),
    getUsers: invoke('auth:getUsers'),
    createUser: invoke('auth:createUser'),
    updateUser: invoke('auth:updateUser'),
    changePassword: invoke('auth:changePassword'),
  },
  patients: {
    getAll: invoke('patients:getAll'),
    getById: invoke('patients:getById'),
    create: invoke('patients:create'),
    update: invoke('patients:update'),
    deactivate: invoke('patients:deactivate'),
    getInsurances: invoke('patients:getInsurances'),
    addInsurance: invoke('patients:addInsurance'),
    removeInsurance: invoke('patients:removeInsurance'),
  },
  agenda: {
    getWeek: invoke('agenda:getWeek'),
    getDay: invoke('agenda:getDay'),
    create: invoke('agenda:create'),
    update: invoke('agenda:update'),
    cancel: invoke('agenda:cancel'),
    updateStatus: invoke('agenda:updateStatus'),
    blockTime: invoke('agenda:blockTime'),
    getTodaySummary: invoke('agenda:getTodaySummary'),
  },
  hco: {
    getByPatient: invoke('hco:getByPatient'),
    createOrGet: invoke('hco:createOrGet'),
    updateAntecedentes: invoke('hco:updateAntecedentes'),
    getConsultas: invoke('hco:getConsultas'),
    createConsulta: invoke('hco:createConsulta'),
    updateConsulta: invoke('hco:updateConsulta'),
    getOdontogram: invoke('hco:getOdontogram'),
    updateToothState: invoke('hco:updateToothState'),
    getToothHistory: invoke('hco:getToothHistory'),
    getImages: invoke('hco:getImages'),
    addImage: invoke('hco:addImage'),
    deleteImage: invoke('hco:deleteImage'),
    openImageDialog: invoke('hco:openImageDialog'),
    getPlans: invoke('hco:getPlans'),
    createPlan: invoke('hco:createPlan'),
    updatePlan: invoke('hco:updatePlan'),
    createPlanItem: invoke('hco:createPlanItem'),
    updatePlanItem: invoke('hco:updatePlanItem'),
    addSession: invoke('hco:addSession'),
  },
  budgets: {
    getByPatient: invoke('budgets:getByPatient'),
    create: invoke('budgets:create'),
    update: invoke('budgets:update'),
    generatePdf: invoke('budgets:generatePdf'),
    addPayment: invoke('budgets:addPayment'),
    getPayments: invoke('budgets:getPayments'),
    getCashReport: invoke('budgets:getCashReport'),
    getAranceles: invoke('budgets:getAranceles'),
    updateArancel: invoke('budgets:updateArancel'),
  },
  insurance: {
    getAll: invoke('insurance:getAll'),
    create: invoke('insurance:create'),
    update: invoke('insurance:update'),
    delete: invoke('insurance:delete'),
  },
  backup: {
    createBackup: invoke('backup:create'),
    restoreBackup: invoke('backup:restore'),
    getBackupList: invoke('backup:getList'),
    getLastBackupDate: invoke('backup:getLastDate'),
  },
  shell: {
    openPath: invoke('shell:openPath'),
  },
})
