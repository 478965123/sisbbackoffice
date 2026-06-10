<template>
  <div class="space-y-6">
    <!-- Header -->
    <div class="flex justify-between items-center">
      <div>
        <h2 class="text-2xl font-bold">
          {{ type === 'tuition' ? t('paymentHistory.title.tuition') : t('paymentHistory.title.afterschool') }}
        </h2>
        <p class="text-sm text-gray-500">{{ t('paymentHistory.description') }}</p>
      </div>
      <div class="flex gap-2">
        <button
          class="inline-flex items-center gap-2 h-9 px-4 text-sm rounded-md border border-gray-300 hover:bg-gray-50 font-medium"
        >
          <Users class="w-4 h-4" />
          Internal Email
        </button>
        <button
          @click="exportData"
          class="inline-flex items-center gap-2 h-9 px-4 text-sm rounded-md bg-primary text-white font-medium hover:bg-primary/90 transition-colors"
        >
          <Download class="w-4 h-4" />
          {{ t('paymentHistory.exportData') }}
        </button>
      </div>
    </div>

    <!-- Filters Card -->
    <div class="rounded-lg border bg-white shadow-sm">
      <div class="flex items-center gap-2 px-6 py-4 border-b">
        <Filter class="w-4 h-4" />
        <h3 class="font-semibold">{{ t('paymentHistory.searchAndFilter') }}</h3>
      </div>
      <div class="p-6 space-y-4">
        <!-- Tuition filters -->
        <template v-if="type === 'tuition'">
          <div class="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-4">
            <!-- Search -->
            <div class="space-y-2 lg:col-span-2">
              <label class="text-sm font-medium">{{ t('paymentHistory.search') }}</label>
              <div class="relative">
                <Search class="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 w-4 h-4" />
                <input
                  v-model="searchTerm"
                  :placeholder="t('paymentHistory.searchPlaceholder')"
                  class="w-full h-10 rounded-md border border-gray-300 pl-10 pr-3 text-sm focus:outline-none focus:ring-2 focus:ring-primary"
                />
              </div>
            </div>
            <!-- Payment Type -->
            <div class="space-y-2">
              <label class="text-sm font-medium">{{ t('paymentHistory.paymentType') }}</label>
              <select v-model="paymentTypeFilter" class="filter-select">
                <option value="all">{{ t('paymentHistory.allTypes') }}</option>
                <option value="yearly">{{ t('paymentHistory.yearly') }}</option>
                <option value="termly">{{ t('paymentHistory.termly') }}</option>
              </select>
            </div>
            <!-- Academic Year -->
            <div class="space-y-2">
              <label class="text-sm font-medium">{{ t('paymentHistory.academicYear') }}</label>
              <select v-model="academicYearFilter" class="filter-select">
                <option value="all">{{ t('paymentHistory.allAcademicYears') }}</option>
                <option v-for="y in uniqueAcademicYears" :key="y" :value="y">{{ y }}</option>
              </select>
            </div>
          </div>

          <div class="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-4">
            <!-- Term -->
            <div class="space-y-2">
              <label class="text-sm font-medium">{{ t('paymentHistory.term') }}</label>
              <select v-model="termFilter" class="filter-select">
                <option value="all">{{ t('paymentHistory.allTerms') }}</option>
                <option v-for="term in uniqueTerms" :key="term" :value="term">{{ term }}</option>
              </select>
            </div>
            <!-- School Level -->
            <div class="space-y-2">
              <label class="text-sm font-medium">{{ t('paymentHistory.schoolLevel') }}</label>
              <select v-model="schoolLevelFilter" class="filter-select">
                <option value="all">{{ t('paymentHistory.allSchoolLevels') }}</option>
                <option value="nk">{{ t('paymentHistory.schoolLevels.nk') }}</option>
                <option value="pri">{{ t('paymentHistory.schoolLevels.pri') }}</option>
                <option value="sf">{{ t('paymentHistory.schoolLevels.sf') }}</option>
              </select>
            </div>
            <!-- Grade -->
            <div class="space-y-2">
              <label class="text-sm font-medium">{{ t('paymentHistory.gradeLevel') }}</label>
              <select v-model="gradeFilter" class="filter-select">
                <option value="all">{{ t('paymentHistory.allGrades') }}</option>
                <option v-for="g in uniqueGrades" :key="g" :value="g">{{ g }}</option>
              </select>
            </div>
            <!-- Room -->
            <div class="space-y-2">
              <label class="text-sm font-medium">{{ t('paymentHistory.room') }}</label>
              <select v-model="roomFilter" class="filter-select">
                <option value="all">{{ t('paymentHistory.allRooms') }}</option>
                <option v-for="r in uniqueRooms" :key="r" :value="r">{{ r }}</option>
              </select>
            </div>
          </div>

          <div class="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-4">
            <!-- Payment Channel -->
            <div class="space-y-2">
              <label class="text-sm font-medium">{{ t('paymentHistory.paymentChannel') }}</label>
              <select v-model="paymentChannelFilter" class="filter-select">
                <option value="all">All Channels</option>
                <option value="credit_card">{{ t('dashboard.creditCard') }}</option>
                <option value="qr_payment">{{ t('dashboard.promptPay') }}</option>
                <option value="counter_bank">{{ t('dashboard.bankCounter') }}</option>
                <option value="wechat_pay">{{ t('dashboard.wechatPay') }}</option>
                <option value="alipay">{{ t('dashboard.alipay') }}</option>
              </select>
            </div>
            <!-- Date From -->
            <div class="space-y-2">
              <label class="text-sm font-medium">{{ t('paymentHistory.from') }}</label>
              <input type="date" v-model="dateFrom" class="filter-select" />
            </div>
            <!-- Date To -->
            <div class="space-y-2">
              <label class="text-sm font-medium">{{ t('paymentHistory.to') }}</label>
              <input type="date" v-model="dateTo" :min="dateFrom" class="filter-select" />
            </div>
          </div>
        </template>

        <!-- After-school filters -->
        <template v-else>
          <div class="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-4">
            <div class="space-y-2 lg:col-span-2">
              <label class="text-sm font-medium">{{ t('paymentHistory.search') }}</label>
              <div class="relative">
                <Search class="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 w-4 h-4" />
                <input
                  v-model="searchTerm"
                  :placeholder="t('paymentHistory.searchPlaceholder')"
                  class="w-full h-10 rounded-md border border-gray-300 pl-10 pr-3 text-sm focus:outline-none focus:ring-2 focus:ring-primary"
                />
              </div>
            </div>
            <div class="space-y-2">
              <label class="text-sm font-medium">{{ t('paymentHistory.activityType') }}</label>
              <select v-model="activityTypeFilter" class="filter-select">
                <option value="all">{{ t('paymentHistory.allActivityTypes') }}</option>
                <option value="ECA">ECA</option>
                <option value="EAS">EAS</option>
              </select>
            </div>
            <div class="space-y-2">
              <label class="text-sm font-medium">{{ t('paymentHistory.schoolLevel') }}</label>
              <select v-model="schoolLevelFilter" class="filter-select">
                <option value="all">{{ t('paymentHistory.allSchoolLevels') }}</option>
                <option value="nk">{{ t('paymentHistory.schoolLevels.nk') }}</option>
                <option value="pri">{{ t('paymentHistory.schoolLevels.pri') }}</option>
                <option value="sf">{{ t('paymentHistory.schoolLevels.sf') }}</option>
              </select>
            </div>
          </div>
          <div class="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-4">
            <div class="space-y-2">
              <label class="text-sm font-medium">{{ t('paymentHistory.gradeLevel') }}</label>
              <select v-model="gradeFilter" class="filter-select">
                <option value="all">{{ t('paymentHistory.allGrades') }}</option>
                <option v-for="g in uniqueGrades" :key="g" :value="g">{{ g }}</option>
              </select>
            </div>
            <div class="space-y-2">
              <label class="text-sm font-medium">{{ t('paymentHistory.room') }}</label>
              <select v-model="roomFilter" class="filter-select">
                <option value="all">{{ t('paymentHistory.allRooms') }}</option>
                <option v-for="r in uniqueRooms" :key="r" :value="r">{{ r }}</option>
              </select>
            </div>
            <div class="space-y-2">
              <label class="text-sm font-medium">{{ t('paymentHistory.paymentChannel') }}</label>
              <select v-model="paymentChannelFilter" class="filter-select">
                <option value="all">All Channels</option>
                <option value="credit_card">{{ t('dashboard.creditCard') }}</option>
                <option value="qr_payment">{{ t('dashboard.promptPay') }}</option>
                <option value="counter_bank">{{ t('dashboard.bankCounter') }}</option>
                <option value="wechat_pay">{{ t('dashboard.wechatPay') }}</option>
                <option value="alipay">{{ t('dashboard.alipay') }}</option>
              </select>
            </div>
            <div class="space-y-2">
              <label class="text-sm font-medium">{{ t('paymentHistory.from') }}</label>
              <input type="date" v-model="dateFrom" class="filter-select" />
            </div>
          </div>
        </template>

        <!-- Filter Actions -->
        <div class="flex justify-end gap-2">
          <button @click="clearFilters" class="h-9 px-4 text-sm rounded-md border border-gray-300 hover:bg-gray-50 font-medium whitespace-nowrap">
            {{ t('paymentHistory.clearAll') }}
          </button>
          <button @click="applyFilters" class="h-9 px-4 text-sm rounded-md bg-primary text-white font-medium hover:bg-primary/90 whitespace-nowrap">
            {{ t('paymentHistory.applyFilters') }}
          </button>
        </div>
      </div>
    </div>

    <!-- Table Card -->
    <div class="rounded-lg border bg-white shadow-sm overflow-hidden">
      <div class="overflow-x-auto">
        <table class="w-full text-sm">
          <thead class="bg-gray-50 border-b">
            <tr>
              <th class="px-4 py-3 text-left font-medium text-gray-600">
                <button @click="handleSort('invoiceNumber')" class="flex items-center gap-1">
                  {{ t('paymentHistory.invoiceNumber') }}
                  <SortIcon :column="'invoiceNumber'" :sortKey="sortKey" :sortDir="sortDirection" />
                </button>
              </th>
              <th class="px-4 py-3 text-left font-medium text-gray-600">
                <button @click="handleSort('student')" class="flex items-center gap-1">
                  {{ t('paymentHistory.student') }}
                  <SortIcon :column="'student'" :sortKey="sortKey" :sortDir="sortDirection" />
                </button>
              </th>
              <th class="px-4 py-3 text-left font-medium text-gray-600">
                <button @click="handleSort('grade')" class="flex items-center gap-1">
                  {{ t('paymentHistory.grade') }}
                  <SortIcon :column="'grade'" :sortKey="sortKey" :sortDir="sortDirection" />
                </button>
              </th>
              <th class="px-4 py-3 text-left font-medium text-gray-600">
                <button @click="handleSort('room')" class="flex items-center gap-1">
                  {{ t('paymentHistory.room') }}
                  <SortIcon :column="'room'" :sortKey="sortKey" :sortDir="sortDirection" />
                </button>
              </th>
              <th v-if="type === 'afterschool'" class="px-4 py-3 text-left font-medium text-gray-600">
                {{ t('paymentHistory.activityType') }}
              </th>
              <th class="px-4 py-3 text-left font-medium text-gray-600">
                <button @click="handleSort('amount')" class="flex items-center gap-1">
                  {{ t('paymentHistory.amount') }}
                  <SortIcon :column="'amount'" :sortKey="sortKey" :sortDir="sortDirection" />
                </button>
              </th>
              <th v-if="type === 'tuition'" class="px-4 py-3 text-left font-medium text-gray-600">
                <button @click="handleSort('paymentType')" class="flex items-center gap-1">
                  {{ t('paymentHistory.type') }}
                  <SortIcon :column="'paymentType'" :sortKey="sortKey" :sortDir="sortDirection" />
                </button>
              </th>
              <th class="px-4 py-3 text-left font-medium text-gray-600">
                <button @click="handleSort('status')" class="flex items-center gap-1">
                  {{ t('paymentHistory.status') }}
                  <SortIcon :column="'status'" :sortKey="sortKey" :sortDir="sortDirection" />
                </button>
              </th>
              <th class="px-4 py-3 text-left font-medium text-gray-600">
                <button @click="handleSort('paymentChannel')" class="flex items-center gap-1">
                  {{ t('paymentHistory.paymentChannel') }}
                  <SortIcon :column="'paymentChannel'" :sortKey="sortKey" :sortDir="sortDirection" />
                </button>
              </th>
              <th class="px-4 py-3 text-left font-medium text-gray-600">
                <button @click="handleSort('date')" class="flex items-center gap-1">
                  {{ t('paymentHistory.date') }}
                  <SortIcon :column="'date'" :sortKey="sortKey" :sortDir="sortDirection" />
                </button>
              </th>
              <th class="px-4 py-3 text-left font-medium text-gray-600">{{ t('paymentHistory.actions') }}</th>
            </tr>
          </thead>
          <tbody class="divide-y">
            <tr v-for="payment in currentPagePayments" :key="payment.id" class="hover:bg-gray-50">
              <td class="px-4 py-3 font-mono text-sm">{{ payment.invoiceNumber }}</td>
              <td class="px-4 py-3">
                <div class="font-medium">{{ payment.studentName }}</div>
                <div class="text-xs text-gray-500">{{ payment.studentId }}</div>
              </td>
              <td class="px-4 py-3">
                <span class="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-gray-100 text-gray-700">
                  {{ payment.studentGrade }}
                </span>
              </td>
              <td class="px-4 py-3">
                <span class="inline-flex items-center px-2 py-0.5 rounded text-xs border border-gray-300 text-gray-700">
                  {{ payment.studentRoom }}
                </span>
              </td>
              <td v-if="type === 'afterschool'" class="px-4 py-3">
                <span
                  class="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium"
                  :class="payment.activityType === 'ECA' ? 'bg-primary/10 text-primary' : 'bg-gray-100 text-gray-700'"
                >
                  {{ payment.activityType }}
                </span>
              </td>
              <td class="px-4 py-3">฿{{ payment.amount.toLocaleString() }}</td>
              <td v-if="type === 'tuition'" class="px-4 py-3">
                <span
                  class="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium"
                  :class="payment.paymentType === 'yearly' ? 'bg-blue-100 text-blue-700' : 'border border-gray-300 text-gray-700'"
                >
                  {{ payment.paymentType === 'yearly' ? t('paymentHistory.yearly') : t('paymentHistory.termly') }}
                </span>
              </td>
              <td class="px-4 py-3">
                <span class="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium" :class="statusClass(payment.status)">
                  {{ payment.status.charAt(0).toUpperCase() + payment.status.slice(1) }}
                </span>
              </td>
              <td class="px-4 py-3 text-sm">{{ channelLabel(payment.paymentChannel) }}</td>
              <td class="px-4 py-3 text-sm">
                {{ payment.status === 'paid' ? formatDate(payment.transactionDate) : '-' }}
              </td>
              <td class="px-4 py-3">
                <button
                  @click="openDetail(payment)"
                  class="inline-flex items-center justify-center h-8 w-8 rounded-md hover:bg-gray-100 transition-colors"
                >
                  <Eye class="w-4 h-4" />
                </button>
              </td>
            </tr>
            <tr v-if="currentPagePayments.length === 0">
              <td :colspan="type === 'tuition' ? 11 : 10" class="px-4 py-8 text-center text-gray-500">
                No records found.
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>

    <!-- Pagination -->
    <div class="flex flex-col sm:flex-row justify-between items-center gap-4">
      <div class="flex items-center gap-4">
        <p class="text-sm text-gray-500 whitespace-nowrap">
          Showing {{ startIndex + 1 }}-{{ Math.min(endIndex, filteredPayments.length) }} of {{ filteredPayments.length }}
        </p>
        <div class="flex items-center gap-2">
          <span class="text-sm text-gray-500">Rows per page:</span>
          <select v-model.number="itemsPerPage" @change="currentPage = 1" class="h-8 w-20 rounded-md border border-gray-300 text-sm px-2">
            <option :value="10">10</option>
            <option :value="50">50</option>
            <option :value="100">100</option>
            <option :value="500">500</option>
          </select>
        </div>
      </div>
      <div v-if="totalPages > 1" class="flex items-center gap-1">
        <button
          @click="currentPage = Math.max(1, currentPage - 1)"
          :disabled="currentPage === 1"
          class="inline-flex items-center justify-center h-8 w-8 rounded-md border border-gray-300 disabled:opacity-50 hover:bg-gray-50"
        >
          <ChevronLeft class="w-4 h-4" />
        </button>
        <button
          v-for="page in visiblePages"
          :key="page"
          @click="page !== '...' && (currentPage = page as number)"
          :class="[
            'inline-flex items-center justify-center h-8 min-w-8 px-2 rounded-md text-sm',
            page === currentPage ? 'bg-primary text-white' : page === '...' ? '' : 'border border-gray-300 hover:bg-gray-50'
          ]"
        >
          {{ page }}
        </button>
        <button
          @click="currentPage = Math.min(totalPages, currentPage + 1)"
          :disabled="currentPage === totalPages"
          class="inline-flex items-center justify-center h-8 w-8 rounded-md border border-gray-300 disabled:opacity-50 hover:bg-gray-50"
        >
          <ChevronRight class="w-4 h-4" />
        </button>
      </div>
    </div>

    <!-- Detail Dialog -->
    <div v-if="selectedPayment" class="fixed inset-0 z-50 flex items-center justify-center">
      <div class="absolute inset-0 bg-black/50" @click="selectedPayment = null"></div>
      <div class="relative bg-white rounded-lg shadow-xl w-full max-w-2xl max-h-[90vh] overflow-y-auto p-6 z-10 m-4">
        <div class="flex items-center gap-2 mb-4">
          <Receipt class="w-5 h-5" />
          <h3 class="text-lg font-semibold">{{ t('paymentHistory.paymentDetails') }}</h3>
          <span class="font-mono text-sm font-bold text-primary bg-primary/10 px-2 py-0.5 rounded">
            — {{ selectedPayment.invoiceNumber }}
          </span>
        </div>

        <div class="space-y-4">
          <!-- Summary -->
          <div class="rounded-lg border p-4">
            <div class="flex justify-between items-start">
              <div>
                <p class="text-xs text-gray-500">Total Amount</p>
                <h3 class="font-semibold text-2xl">฿{{ selectedPayment.amount.toLocaleString() }}</h3>
              </div>
              <div class="text-right">
                <span class="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium" :class="statusClass(selectedPayment.status)">
                  {{ selectedPayment.status.charAt(0).toUpperCase() + selectedPayment.status.slice(1) }}
                </span>
                <p class="text-sm text-gray-500 mt-1">{{ formatDateTime(selectedPayment.transactionDate) }}</p>
              </div>
            </div>
            <div v-if="selectedPayment.creditNoteAmount" class="flex gap-6 mt-3 pt-3 border-t">
              <div>
                <p class="text-xs text-gray-500">Credit Note Used</p>
                <p class="font-medium text-orange-600">-฿{{ selectedPayment.creditNoteAmount.toLocaleString() }}</p>
              </div>
              <div>
                <p class="text-xs text-gray-500">Amount Paid</p>
                <p class="font-semibold text-green-600">฿{{ (selectedPayment.amount - selectedPayment.creditNoteAmount).toLocaleString() }}</p>
              </div>
            </div>
          </div>

          <!-- Invoice Items -->
          <div class="rounded-lg border p-4">
            <h4 class="font-medium mb-3">Invoice Items</h4>
            <table class="w-full text-sm">
              <thead class="border-b">
                <tr>
                  <th class="text-left pb-2 font-medium text-gray-600">Description</th>
                  <th class="text-right pb-2 font-medium text-gray-600">Amount</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td class="pt-2">
                    {{ selectedPayment.paymentType === 'yearly' ? 'Annual Tuition Fee' : `${selectedPayment.term} Tuition Fee` }}
                    <span class="text-xs text-gray-500 block">{{ selectedPayment.academicYear }}</span>
                  </td>
                  <td class="pt-2 text-right font-medium">฿{{ selectedPayment.amount.toLocaleString() }}</td>
                </tr>
              </tbody>
            </table>
            <div class="flex justify-end pt-2 pr-0 text-sm border-t mt-2">
              <span class="text-gray-500 mr-2">Total:</span>
              <span class="font-semibold">฿{{ selectedPayment.amount.toLocaleString() }}</span>
            </div>
          </div>

          <!-- Student + Payment Info -->
          <div class="rounded-lg border p-4 grid grid-cols-2 gap-6">
            <div>
              <h4 class="font-medium mb-3">{{ t('paymentHistory.studentInformation') }}</h4>
              <div class="space-y-3 text-sm">
                <div>
                  <p class="text-gray-500">{{ t('paymentHistory.studentName') }}</p>
                  <p class="font-medium">{{ selectedPayment.studentName }}</p>
                </div>
                <div>
                  <p class="text-gray-500">{{ t('paymentHistory.studentId') }}</p>
                  <p class="font-mono">{{ selectedPayment.studentId }}</p>
                </div>
                <div>
                  <p class="text-gray-500">{{ t('paymentHistory.gradeLevel') }}</p>
                  <span class="inline-flex items-center px-2 py-0.5 rounded text-xs bg-gray-100 text-gray-700">{{ selectedPayment.studentGrade }}</span>
                </div>
                <div>
                  <p class="text-gray-500">{{ t('paymentHistory.room') }}</p>
                  <span class="inline-flex items-center px-2 py-0.5 rounded text-xs bg-gray-100 text-gray-700">{{ selectedPayment.studentRoom }}</span>
                </div>
              </div>
            </div>
            <div>
              <h4 class="font-medium mb-3">{{ t('paymentHistory.paymentInformation') }}</h4>
              <div class="space-y-3 text-sm">
                <div>
                  <p class="text-gray-500">{{ t('paymentHistory.payerName') }}</p>
                  <p class="font-medium">{{ selectedPayment.payerName }}</p>
                </div>
                <div>
                  <p class="text-gray-500">{{ t('paymentHistory.paymentChannel') }}</p>
                  <div class="flex items-center gap-2">
                    <CreditCard class="w-4 h-4" />
                    <span>{{ channelLabel(selectedPayment.paymentChannel) }}</span>
                  </div>
                </div>
                <div>
                  <p class="text-gray-500">{{ t('paymentHistory.dueDate') }}</p>
                  <p>{{ selectedPayment.dueDate ? formatDate(selectedPayment.dueDate) : 'N/A' }}</p>
                </div>
              </div>
            </div>
          </div>

          <!-- Transaction Details -->
          <div class="rounded-lg border p-4">
            <h4 class="font-medium mb-3">{{ t('paymentHistory.transactionDetails') }}</h4>
            <div class="space-y-3 text-sm">
              <div>
                <p class="text-gray-500">Transaction No.</p>
                <p class="font-mono">{{ selectedPayment.referenceNumber || 'N/A' }}</p>
              </div>
              <template v-if="['qr_payment','wechat_pay','alipay','credit_card'].includes(selectedPayment.paymentChannel) && selectedPayment.ref1">
                <div>
                  <p class="text-gray-500">Ref 1</p>
                  <p class="font-mono">{{ selectedPayment.ref1 }}</p>
                </div>
                <div v-if="selectedPayment.ref2">
                  <p class="text-gray-500">Ref 2</p>
                  <p class="font-mono">{{ selectedPayment.ref2 }}</p>
                </div>
              </template>
            </div>
          </div>

          <!-- Actions -->
          <div class="flex justify-between pt-2">
            <button
              @click="downloadReceipt(selectedPayment)"
              class="inline-flex items-center gap-2 h-9 px-4 text-sm rounded-md border border-gray-300 hover:bg-gray-50 font-medium"
            >
              <Download class="w-4 h-4" />
              {{ t('paymentHistory.downloadReceipt') }}
            </button>
            <button
              v-if="selectedPayment.status === 'unpaid'"
              @click="toast.success(`Payment retry initiated for ${selectedPayment.invoiceNumber}`)"
              class="h-9 px-4 text-sm rounded-md bg-primary text-white font-medium hover:bg-primary/90"
            >
              {{ t('paymentHistory.retryPayment') }}
            </button>
          </div>
        </div>

        <button @click="selectedPayment = null" class="absolute top-4 right-4 p-1 rounded hover:bg-gray-100">
          <X class="w-5 h-5 text-gray-400" />
        </button>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, watch, onMounted } from 'vue'
import { useI18n } from 'vue-i18n'
import { format } from 'date-fns'
import { toast } from 'vue-sonner'
import {
  Search, Download, Filter, Eye, Receipt, CreditCard, Users,
  ChevronLeft, ChevronRight, ArrowUpDown, ChevronUp, ChevronDown, X
} from 'lucide-vue-next'
import { useBranchStore } from '@/stores/branch'

// ─── SORT ICON INLINE COMPONENT ──────────────────────────────────────────────
const SortIcon = {
  props: ['column', 'sortKey', 'sortDir'],
  template: `
    <span class="ml-0.5">
      <svg v-if="column !== sortKey" class="w-4 h-4 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M7 16V4m0 0L3 8m4-4l4 4m6 0v12m0 0l4-4m-4 4l-4-4"/>
      </svg>
      <svg v-else-if="sortDir === 'asc'" class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 15l7-7 7 7"/>
      </svg>
      <svg v-else class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 9l-7 7-7-7"/>
      </svg>
    </span>
  `
}

// ─── PROPS ────────────────────────────────────────────────────────────────────
const props = defineProps<{
  type?: 'tuition' | 'afterschool'
}>()

const type = computed(() => props.type ?? 'tuition')

// ─── I18N & STORE ─────────────────────────────────────────────────────────────
const { t } = useI18n()
const branchStore = useBranchStore()

// ─── TYPES ────────────────────────────────────────────────────────────────────
interface PaymentRecord {
  id: string
  invoiceNumber: string
  studentName: string
  studentId: string
  studentGrade: string
  studentRoom: string
  schoolLevel: 'nk' | 'pri' | 'sf'
  location: string
  amount: number
  paymentType: 'yearly' | 'termly'
  academicYear: string
  term: string
  paymentChannel: string
  payerName: string
  status: 'paid' | 'unpaid' | 'overdue' | 'cancelled'
  transactionDate: Date
  parentType?: 'internal' | 'external'
  activityType?: 'ECA' | 'EAS'
  referenceNumber?: string
  ref1?: string
  ref2?: string
  creditNoteAmount?: number
  paymentDescription?: string
  dueDate?: Date
  notes?: string
}

type SortKey = 'invoiceNumber' | 'student' | 'grade' | 'room' | 'amount' | 'paymentType' | 'status' | 'date' | 'activityType' | 'paymentChannel'
type SortDir = 'asc' | 'desc'

// ─── MOCK DATA ────────────────────────────────────────────────────────────────
const ALL_GRADES = ['Nursery', 'KG 1', 'KG 2', 'KG 3', 'G1', 'G2', 'G3', 'G4', 'G5', 'G6', 'G7', 'G8', 'G9', 'G10', 'G11', 'G12']
const SCHOOL_LEVEL_MAP: Record<string, string[]> = {
  nk: ['Nursery', 'KG 1', 'KG 2', 'KG 3'],
  pri: ['G1', 'G2', 'G3', 'G4', 'G5', 'G6'],
  sf: ['G7', 'G8', 'G9', 'G10', 'G11', 'G12']
}
function getSchoolLevel(grade: string): 'nk' | 'pri' | 'sf' {
  if (SCHOOL_LEVEL_MAP.nk.includes(grade)) return 'nk'
  if (SCHOOL_LEVEL_MAP.pri.includes(grade)) return 'pri'
  return 'sf'
}

function generateMockPayments(): PaymentRecord[] {
  const rooms = ['A', 'B', 'C', 'D', 'E']
  const locations = ['PU', 'SV', 'TB', 'CM', 'NB', 'RY']
  const academicYears = ['2023/2024', '2024/2025', '2025/2026', '2026/2027']
  const terms = ['Full Year', 'Term 1', 'Term 2', 'Term 3']
  const firstNames = ['John', 'Sarah', 'Mike', 'Lisa', 'David', 'Emma', 'James', 'Sophia', 'William', 'Olivia']
  const lastNames = ['Smith', 'Johnson', 'Williams', 'Brown', 'Jones', 'Garcia', 'Miller', 'Davis']
  const channels = ['credit_card', 'wechat_pay', 'alipay', 'qr_payment', 'counter_bank']
  const payments: PaymentRecord[] = []

  for (let i = 1; i <= 125; i++) {
    const grade = ALL_GRADES[i % ALL_GRADES.length]
    const paymentType = i % 3 === 0 ? 'yearly' : 'termly'
    const academicYear = academicYears[i % academicYears.length]
    const term = paymentType === 'yearly' ? 'Full Year' : terms[1 + (i % 3)]
    const amount = paymentType === 'yearly' ? 125000 : 42000
    const channel = channels[i % channels.length]
    const location = locations[i % locations.length]
    const date = new Date()
    date.setDate(date.getDate() - (i * 2 % 90))

    payments.push({
      id: i.toString(),
      invoiceNumber: `INV-2025-${String(1234 + i).padStart(6, '0')}`,
      studentName: `${firstNames[i % firstNames.length]} ${lastNames[i % lastNames.length]}`,
      studentId: `ST${String(1234 + i).padStart(6, '0')}`,
      studentGrade: grade,
      studentRoom: rooms[i % rooms.length],
      schoolLevel: getSchoolLevel(grade),
      location,
      amount,
      paymentType: paymentType as 'yearly' | 'termly',
      academicYear,
      term,
      paymentChannel: channel,
      payerName: `Mr. ${firstNames[(i + 1) % firstNames.length]} ${lastNames[(i + 2) % lastNames.length]}`,
      status: 'paid',
      transactionDate: date,
      parentType: i % 3 === 0 ? 'external' : 'internal',
      activityType: i % 2 === 0 ? 'ECA' : 'EAS',
      referenceNumber: `TXN-${String(10000 + i).padStart(8, '0')}`,
      ref1: ['qr_payment', 'wechat_pay', 'alipay', 'credit_card'].includes(channel) ? String(Math.floor(Math.random() * 1e13)).padStart(13, '0') : undefined,
      creditNoteAmount: i === 1 ? 15000 : undefined,
      dueDate: new Date(date.getTime() + 15 * 24 * 60 * 60 * 1000),
      notes: 'Payment completed successfully'
    })
  }
  return payments
}

const allPayments = generateMockPayments()

// ─── FILTER STATE ─────────────────────────────────────────────────────────────
const searchTerm = ref('')
const paymentTypeFilter = ref('all')
const academicYearFilter = ref('all')
const termFilter = ref('all')
const schoolLevelFilter = ref('all')
const gradeFilter = ref('all')
const roomFilter = ref('all')
const paymentChannelFilter = ref('all')
const activityTypeFilter = ref('all')
const dateFrom = ref('')
const dateTo = ref('')

const filteredPayments = ref<PaymentRecord[]>([])
const sortKey = ref<SortKey>('date')
const sortDirection = ref<SortDir>('desc')
const currentPage = ref(1)
const itemsPerPage = ref(10)
const selectedPayment = ref<PaymentRecord | null>(null)

// ─── BRANCH FILTERED ──────────────────────────────────────────────────────────
const branchPayments = computed(() =>
  branchStore.selectedBranch === 'ALL'
    ? allPayments
    : allPayments.filter(p => p.location === branchStore.selectedBranch)
)

onMounted(() => {
  filteredPayments.value = branchPayments.value
})

watch(() => branchStore.selectedBranch, () => {
  filteredPayments.value = branchPayments.value
  currentPage.value = 1
})

// ─── DERIVED FILTERS ──────────────────────────────────────────────────────────
const uniqueAcademicYears = computed(() =>
  [...new Set(branchPayments.value.map(p => p.academicYear))].sort()
)

const uniqueTerms = computed(() =>
  [...new Set(
    branchPayments.value
      .filter(p => academicYearFilter.value === 'all' || p.academicYear === academicYearFilter.value)
      .map(p => p.term)
  )].filter(t => t !== 'Full Year').sort()
)

const uniqueGrades = computed(() => {
  if (schoolLevelFilter.value === 'all') return ALL_GRADES
  return SCHOOL_LEVEL_MAP[schoolLevelFilter.value] ?? ALL_GRADES
})

const uniqueRooms = computed(() =>
  [...new Set(branchPayments.value.map(p => p.studentRoom))].sort()
)

// ─── SORTED + PAGINATED ───────────────────────────────────────────────────────
const sortedPayments = computed(() => {
  const dir = sortDirection.value === 'asc' ? 1 : -1
  return [...filteredPayments.value].sort((a, b) => {
    switch (sortKey.value) {
      case 'invoiceNumber': return a.invoiceNumber.localeCompare(b.invoiceNumber) * dir
      case 'student': return a.studentName.localeCompare(b.studentName) * dir
      case 'grade': return a.studentGrade.localeCompare(b.studentGrade) * dir
      case 'room': return a.studentRoom.localeCompare(b.studentRoom) * dir
      case 'amount': return (a.amount - b.amount) * dir
      case 'paymentType': return a.paymentType.localeCompare(b.paymentType) * dir
      case 'status': return a.status.localeCompare(b.status) * dir
      case 'date': return (a.transactionDate.getTime() - b.transactionDate.getTime()) * dir
      case 'activityType': return (a.activityType ?? '').localeCompare(b.activityType ?? '') * dir
      case 'paymentChannel': return a.paymentChannel.localeCompare(b.paymentChannel) * dir
      default: return 0
    }
  })
})

const totalPages = computed(() => Math.ceil(sortedPayments.value.length / itemsPerPage.value))
const startIndex = computed(() => (currentPage.value - 1) * itemsPerPage.value)
const endIndex = computed(() => startIndex.value + itemsPerPage.value)
const currentPagePayments = computed(() => sortedPayments.value.slice(startIndex.value, endIndex.value))

const visiblePages = computed(() => {
  const pages: (number | string)[] = []
  const total = totalPages.value
  const cur = currentPage.value
  if (total <= 7) {
    for (let i = 1; i <= total; i++) pages.push(i)
  } else {
    pages.push(1)
    if (cur > 3) pages.push('...')
    for (let i = Math.max(2, cur - 1); i <= Math.min(total - 1, cur + 1); i++) pages.push(i)
    if (cur < total - 2) pages.push('...')
    pages.push(total)
  }
  return pages
})

// ─── METHODS ─────────────────────────────────────────────────────────────────
function handleSort(column: SortKey) {
  if (sortKey.value === column) {
    sortDirection.value = sortDirection.value === 'asc' ? 'desc' : 'asc'
  } else {
    sortKey.value = column
    sortDirection.value = column === 'date' || column === 'amount' ? 'desc' : 'asc'
  }
}

function applyFilters() {
  let result = branchPayments.value

  if (searchTerm.value) {
    const s = searchTerm.value.toLowerCase()
    result = result.filter(p =>
      p.invoiceNumber.toLowerCase().includes(s) ||
      p.studentName.toLowerCase().includes(s) ||
      p.studentId.toLowerCase().includes(s)
    )
  }
  if (paymentTypeFilter.value !== 'all') result = result.filter(p => p.paymentType === paymentTypeFilter.value)
  if (academicYearFilter.value !== 'all') result = result.filter(p => p.academicYear === academicYearFilter.value)
  if (termFilter.value !== 'all') result = result.filter(p => p.term === termFilter.value)
  if (schoolLevelFilter.value !== 'all') result = result.filter(p => p.schoolLevel === schoolLevelFilter.value)
  if (gradeFilter.value !== 'all') result = result.filter(p => p.studentGrade === gradeFilter.value)
  if (roomFilter.value !== 'all') result = result.filter(p => p.studentRoom === roomFilter.value)
  if (paymentChannelFilter.value !== 'all') result = result.filter(p => p.paymentChannel === paymentChannelFilter.value)
  if (activityTypeFilter.value !== 'all') result = result.filter(p => p.activityType === activityTypeFilter.value)
  if (dateFrom.value) result = result.filter(p => p.transactionDate >= new Date(dateFrom.value))
  if (dateTo.value) result = result.filter(p => p.transactionDate <= new Date(dateTo.value))

  filteredPayments.value = result
  currentPage.value = 1
}

function clearFilters() {
  searchTerm.value = ''
  paymentTypeFilter.value = 'all'
  academicYearFilter.value = 'all'
  termFilter.value = 'all'
  schoolLevelFilter.value = 'all'
  gradeFilter.value = 'all'
  roomFilter.value = 'all'
  paymentChannelFilter.value = 'all'
  activityTypeFilter.value = 'all'
  dateFrom.value = ''
  dateTo.value = ''
  filteredPayments.value = branchPayments.value
  currentPage.value = 1
}

function openDetail(payment: PaymentRecord) {
  selectedPayment.value = payment
}

function statusClass(status: string): string {
  const map: Record<string, string> = {
    paid: 'bg-green-100 text-green-700',
    unpaid: 'bg-yellow-100 text-yellow-700',
    overdue: 'bg-red-100 text-red-700',
    cancelled: 'bg-gray-100 text-gray-600'
  }
  return map[status] ?? 'bg-gray-100 text-gray-700'
}

function channelLabel(channel: string): string {
  const labels: Record<string, string> = {
    credit_card: t('dashboard.creditCard'),
    qr_payment: t('dashboard.promptPay'),
    counter_bank: t('dashboard.bankCounter'),
    wechat_pay: t('dashboard.wechatPay'),
    alipay: t('dashboard.alipay')
  }
  return labels[channel] ?? channel
}

function formatDate(d: Date): string {
  return format(d, 'MMM dd, yyyy')
}

function formatDateTime(d: Date): string {
  return format(d, "MMM dd, yyyy 'at' HH:mm")
}

function downloadReceipt(payment: PaymentRecord) {
  toast.success('Receipt downloaded successfully')
  const content = `Receipt for ${payment.invoiceNumber}\nStudent: ${payment.studentName}\nAmount: ฿${payment.amount.toLocaleString()}\nDate: ${formatDate(payment.transactionDate)}`
  const blob = new Blob([content], { type: 'text/plain' })
  const link = document.createElement('a')
  link.href = URL.createObjectURL(blob)
  link.download = `receipt-${payment.invoiceNumber}.txt`
  document.body.appendChild(link)
  link.click()
  document.body.removeChild(link)
}

function exportData() {
  const total = filteredPayments.value.reduce((s, p) => s + p.amount, 0)
  const rows = [
    ['Invoice No.', 'Student Name', 'Student ID', 'Grade', 'Amount', 'Type', 'Channel', 'Status', 'Date'].join(','),
    ...filteredPayments.value.map(p => [
      p.invoiceNumber,
      p.studentName,
      p.studentId,
      p.studentGrade,
      p.amount,
      p.paymentType,
      p.paymentChannel,
      p.status,
      p.status === 'paid' ? format(p.transactionDate, 'yyyy-MM-dd') : ''
    ].join(','))
  ]
  const blob = new Blob([rows.join('\n')], { type: 'text/csv;charset=utf-8;' })
  const link = document.createElement('a')
  link.href = URL.createObjectURL(blob)
  link.download = `payment-history-${type.value}-${format(new Date(), 'yyyy-MM-dd')}.csv`
  document.body.appendChild(link)
  link.click()
  document.body.removeChild(link)
  toast.success(`Exported ${filteredPayments.value.length} records`, { description: `Total: ฿${total.toLocaleString()}` })
}
</script>

<style scoped>
.filter-select {
  @apply w-full h-10 rounded-md border border-gray-300 bg-white px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary;
}
</style>
