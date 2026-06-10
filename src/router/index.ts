import { createRouter, createWebHistory } from 'vue-router'

// ─── LAYOUTS ─────────────────────────────────────────────────────────────────
const AppLayout = () => import('@/layouts/AppLayout.vue')

// ─── VIEWS ───────────────────────────────────────────────────────────────────
// Tuition
const TuitionDashboard    = () => import('@/views/tuition/TuitionDashboard.vue')
const TuitionTermSettings = () => import('@/views/tuition/TuitionTermSettings.vue')
const PaymentHistory      = () => import('@/views/tuition/PaymentHistory.vue')
const TuitionInvoices     = () => import('@/views/tuition/TuitionInvoices.vue')

// ECA & EAS
const AfterSchoolDashboard = () => import('@/views/eca/AfterSchoolDashboard.vue')
const AfterSchoolSettings  = () => import('@/views/eca/AfterSchoolSettings.vue')
const CourseQuota          = () => import('@/views/eca/CourseQuota.vue')
const EcaPaymentHistory    = () => import('@/views/eca/EcaPaymentHistory.vue')
const EcaReceipts          = () => import('@/views/eca/EcaReceipts.vue')

// Camp
const CampDashboard    = () => import('@/views/camp/CampDashboard.vue')
const CampSettings     = () => import('@/views/camp/CampSettings.vue')
const CampImport       = () => import('@/views/camp/CampImport.vue')
const CampManagement   = () => import('@/views/camp/CampManagement.vue')
const CampPayments     = () => import('@/views/camp/CampPayments.vue')
const CampReceipts     = () => import('@/views/camp/CampReceipts.vue')

// Event & Exam
const EventDashboard   = () => import('@/views/event/EventDashboard.vue')
const EventImport      = () => import('@/views/event/EventImport.vue')
const EventManagement  = () => import('@/views/event/EventManagement.vue')
const EventPayments    = () => import('@/views/event/EventPayments.vue')
const EventReceipts    = () => import('@/views/event/EventReceipts.vue')

// Trip
const TripDashboard    = () => import('@/views/trip/TripDashboard.vue')
const TripManagement   = () => import('@/views/trip/TripManagement.vue')
const TripPayments     = () => import('@/views/trip/TripPayments.vue')
const TripReceipts     = () => import('@/views/trip/TripReceipts.vue')

// Invoice
const InvoiceManagement    = () => import('@/views/invoice/InvoiceManagement.vue')
const CreditNoteManagement = () => import('@/views/invoice/CreditNoteManagement.vue')

// Email
const DebtReminders    = () => import('@/views/email/DebtReminders.vue')
const EmailJobs        = () => import('@/views/email/EmailJobs.vue')

// Users
const UserManagement   = () => import('@/views/UserManagement.vue')

// Not Found
const NotFound = () => import('@/views/NotFound.vue')

// ─── ROUTER ───────────────────────────────────────────────────────────────────
const router = createRouter({
  history: createWebHistory(),
  routes: [
    {
      path: '/',
      redirect: '/tuition/dashboard',
    },
    {
      path: '/',
      component: AppLayout,
      children: [
        // Tuition
        { path: 'tuition/dashboard',     component: TuitionDashboard },
        { path: 'tuition/term-settings', component: TuitionTermSettings },
        { path: 'tuition/payment-history', component: PaymentHistory },
        { path: 'tuition/invoices',      component: TuitionInvoices },

        // ECA & EAS
        { path: 'eca-eas/dashboard',     component: AfterSchoolDashboard },
        { path: 'eca-eas/settings',      component: AfterSchoolSettings },
        { path: 'eca-eas/quota',         component: CourseQuota },
        { path: 'eca-eas/payment-history', component: EcaPaymentHistory },
        { path: 'eca-eas/receipts',      component: EcaReceipts },

        // Camp
        { path: 'camps/dashboard',       component: CampDashboard },
        { path: 'camps/settings',        component: CampSettings },
        { path: 'camps/import',          component: CampImport },
        { path: 'camps/management',      component: CampManagement },
        { path: 'camps/payment-reports', component: CampPayments },
        { path: 'camps/receipts',        component: CampReceipts },

        // Event & Exam
        { path: 'event-exam/dashboard',       component: EventDashboard },
        { path: 'event-exam/import',          component: EventImport },
        { path: 'event-exam/management',      component: EventManagement },
        { path: 'event-exam/payment-reports', component: EventPayments },
        { path: 'event-exam/receipts',        component: EventReceipts },

        // Trip
        { path: 'trip/dashboard',        component: TripDashboard },
        { path: 'trip/management',       component: TripManagement },
        { path: 'trip/payment-reports',  component: TripPayments },
        { path: 'trip/receipts',         component: TripReceipts },

        // Invoice
        { path: 'invoice/management',    component: InvoiceManagement },
        { path: 'invoice/credit-notes',  component: CreditNoteManagement },

        // Email
        { path: 'email/reminders',       component: DebtReminders },
        { path: 'email/jobs',            component: EmailJobs },

        // Users
        { path: 'users',                 component: UserManagement },
      ],
    },
    { path: '/:pathMatch(.*)*', component: NotFound },
  ],
})

export default router
