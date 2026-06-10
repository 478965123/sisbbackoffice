<template>
  <div class="space-y-6">
    <div class="flex items-start justify-between">
      <div>
        <h2 class="text-2xl font-bold">{{ activeTab === 'student-sync' ? 'Student Sync Status' : 'User Management' }}</h2>
        <p class="text-sm text-gray-500">
          {{ activeTab === 'student-sync'
            ? 'Monitor and manage student data synchronization from SchoolBase'
            : 'Manage user accounts, roles, permissions, and student sync status' }}
        </p>
      </div>
      <div v-if="activeTab === 'student-sync'" class="flex items-center gap-3">
        <span v-if="lastBulkSyncDate" class="text-xs text-gray-500">Last synced: {{ lastBulkSyncDate.toLocaleString() }}</span>
        <button @click="handleBulkSync" :disabled="isBulkSyncing" class="flex items-center gap-2 px-4 py-2 text-sm bg-gray-900 text-white rounded-md hover:bg-gray-800 disabled:opacity-50">
          <RefreshCw class="w-4 h-4" :class="{ 'animate-spin': isBulkSyncing }" />
          {{ isBulkSyncing ? 'Syncing...' : 'Sync All Students' }}
        </button>
      </div>
    </div>

    <!-- Tabs -->
    <div class="border-b">
      <div class="flex gap-1">
        <button
          v-for="tab in tabs" :key="tab.id"
          @click="activeTab = tab.id"
          class="flex items-center gap-2 px-4 py-2.5 text-sm font-medium border-b-2 -mb-px transition-colors"
          :class="activeTab === tab.id ? 'border-gray-900 text-gray-900' : 'border-transparent text-gray-500 hover:text-gray-700'"
        >
          <component :is="tab.icon" class="w-4 h-4" />
          {{ tab.label }}
        </button>
      </div>
    </div>

    <!-- ═══ USERS TAB ═══ -->
    <template v-if="activeTab === 'users'">
      <div class="flex justify-end">
        <button @click="openCreate" class="flex items-center gap-2 px-4 py-2 text-sm bg-gray-900 text-white rounded-md hover:bg-gray-800">
          <UserPlus class="w-4 h-4" />
          Add New User
        </button>
      </div>

      <!-- Summary Cards -->
      <div class="grid gap-4 md:grid-cols-5">
        <div class="rounded-lg border bg-white shadow-sm p-4">
          <p class="text-sm font-medium text-gray-600 mb-1">Total Users</p>
          <div class="text-2xl font-bold">{{ users.length }}</div>
          <p class="text-xs text-gray-500">{{ summaryStats.activeUsers }} active</p>
        </div>
        <div class="rounded-lg border bg-white shadow-sm p-4">
          <p class="text-sm font-medium text-gray-600 mb-1">Administrators</p>
          <div class="text-2xl font-bold text-blue-600">{{ summaryStats.admins }}</div>
          <p class="text-xs text-gray-500">Full access</p>
        </div>
        <div class="rounded-lg border bg-white shadow-sm p-4">
          <p class="text-sm font-medium text-gray-600 mb-1">Managers</p>
          <div class="text-2xl font-bold text-blue-600">{{ summaryStats.managers }}</div>
          <p class="text-xs text-gray-500">Management level</p>
        </div>
        <div class="rounded-lg border bg-white shadow-sm p-4">
          <p class="text-sm font-medium text-gray-600 mb-1">Staff</p>
          <div class="text-2xl font-bold text-blue-600">{{ summaryStats.staff }}</div>
          <p class="text-xs text-gray-500">Limited access</p>
        </div>
        <div class="rounded-lg border bg-white shadow-sm p-4">
          <p class="text-sm font-medium text-gray-600 mb-1">Active Users</p>
          <div class="text-2xl font-bold text-green-600">{{ summaryStats.activeUsers }}</div>
          <p class="text-xs text-gray-500">{{ Math.round((summaryStats.activeUsers / users.length) * 100) }}% of total</p>
        </div>
      </div>

      <!-- Filters -->
      <div class="rounded-lg border bg-white shadow-sm p-4">
        <div class="grid gap-3 md:grid-cols-3">
          <div class="relative">
            <Search class="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
            <input v-model="staged.search" placeholder="Search by name or email..." class="w-full border rounded-md pl-9 pr-3 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-gray-300" />
          </div>
          <select v-model="staged.role" class="border rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-gray-300">
            <option value="">All Roles</option>
            <option value="admin">Administrator</option>
            <option value="manager">Manager</option>
            <option value="staff">Staff</option>
            <option value="viewer">Viewer</option>
          </select>
          <select v-model="staged.status" class="border rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-gray-300">
            <option value="">All Status</option>
            <option value="active">Active</option>
            <option value="inactive">Inactive</option>
          </select>
        </div>
        <div class="flex justify-end gap-2 mt-3">
          <button @click="clearFilters" class="px-3 py-1.5 text-sm border rounded-md hover:bg-gray-50">Clear All</button>
          <button @click="applyFilters" class="px-3 py-1.5 text-sm bg-gray-900 text-white rounded-md hover:bg-gray-800">Apply Filters</button>
        </div>
      </div>

      <!-- Users Table -->
      <div class="rounded-lg border bg-white shadow-sm overflow-hidden">
        <table class="w-full text-sm">
          <thead class="bg-gray-50 border-b">
            <tr>
              <th class="text-left px-4 py-3 font-medium text-gray-600 cursor-pointer select-none" @click="toggleSort('name')">
                <div class="flex items-center gap-1">User <component :is="sortIcon('name')" class="w-3 h-3" /></div>
              </th>
              <th class="text-left px-4 py-3 font-medium text-gray-600">Contact</th>
              <th class="text-left px-4 py-3 font-medium text-gray-600">Location</th>
              <th class="text-left px-4 py-3 font-medium text-gray-600">Role</th>
              <th class="text-left px-4 py-3 font-medium text-gray-600">Status</th>
              <th class="text-left px-4 py-3 font-medium text-gray-600">Last Login</th>
              <th class="text-left px-4 py-3 font-medium text-gray-600 cursor-pointer select-none" @click="toggleSort('date')">
                <div class="flex items-center gap-1">Created <component :is="sortIcon('date')" class="w-3 h-3" /></div>
              </th>
              <th class="text-left px-4 py-3 font-medium text-gray-600">Actions</th>
            </tr>
          </thead>
          <tbody class="divide-y">
            <tr v-for="user in paginatedUsers" :key="user.id" class="hover:bg-gray-50">
              <td class="px-4 py-3">
                <div class="font-medium">{{ user.firstName }} {{ user.lastName }}</div>
                <div class="text-xs text-gray-500 flex items-center gap-1"><Mail class="w-3 h-3" />{{ user.email }}</div>
              </td>
              <td class="px-4 py-3 text-sm text-gray-600">
                <div class="flex items-center gap-1"><Phone class="w-3 h-3" />{{ user.phone }}</div>
              </td>
              <td class="px-4 py-3">
                <div class="flex flex-wrap gap-1">
                  <span v-for="loc in user.locations" :key="loc" class="inline-flex items-center px-1.5 py-0.5 rounded border text-xs text-gray-600">{{ loc }}</span>
                </div>
              </td>
              <td class="px-4 py-3">
                <span class="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium" :class="roleBadgeClass(user.role)">
                  {{ roleLabel(user.role) }}
                </span>
              </td>
              <td class="px-4 py-3">
                <button @click="pendingToggleId = user.id" :class="['relative inline-flex h-5 w-9 items-center rounded-full transition-colors focus:outline-none', user.status === 'active' ? 'bg-green-500' : 'bg-gray-300']">
                  <span :class="['inline-block h-3 w-3 transform rounded-full bg-white transition-transform', user.status === 'active' ? 'translate-x-5' : 'translate-x-1']" />
                </button>
              </td>
              <td class="px-4 py-3 text-xs text-gray-600">
                <template v-if="user.lastLogin">
                  <div>{{ user.lastLogin.toLocaleDateString() }}</div>
                  <div class="text-gray-400">{{ user.lastLogin.toLocaleTimeString() }}</div>
                </template>
                <span v-else class="text-gray-400">Never</span>
              </td>
              <td class="px-4 py-3 text-xs text-gray-600">
                <div class="flex items-center gap-1"><Calendar class="w-3 h-3" />{{ user.createdAt.toLocaleDateString() }}</div>
              </td>
              <td class="px-4 py-3">
                <div class="flex gap-1">
                  <button @click="openEdit(user)" class="p-1.5 rounded hover:bg-gray-100 text-gray-600"><Pencil class="w-4 h-4" /></button>
                  <button @click="openDeleteUser(user)" class="p-1.5 rounded hover:bg-red-100 text-red-600"><Trash2 class="w-4 h-4" /></button>
                </div>
              </td>
            </tr>
            <tr v-if="paginatedUsers.length === 0">
              <td colspan="8" class="px-4 py-8 text-center text-gray-400">No users found</td>
            </tr>
          </tbody>
        </table>
        <div class="flex items-center justify-between px-4 py-3 border-t">
          <p class="text-xs text-gray-500">Showing {{ filteredUsers.length === 0 ? 0 : userStartIdx + 1 }}–{{ Math.min(userEndIdx, filteredUsers.length) }} of {{ filteredUsers.length }}</p>
          <div v-if="userTotalPages > 1" class="flex items-center gap-1">
            <button @click="userPage > 1 && userPage--" :disabled="userPage === 1" class="p-1 rounded border disabled:opacity-40 hover:bg-gray-50"><ChevronLeft class="w-4 h-4" /></button>
            <span class="px-2 text-sm">{{ userPage }} / {{ userTotalPages }}</span>
            <button @click="userPage < userTotalPages && userPage++" :disabled="userPage === userTotalPages" class="p-1 rounded border disabled:opacity-40 hover:bg-gray-50"><ChevronRight class="w-4 h-4" /></button>
          </div>
        </div>
      </div>
    </template>

    <!-- ═══ STUDENT SYNC TAB ═══ -->
    <template v-if="activeTab === 'student-sync'">
      <!-- Sync Stats -->
      <div class="grid gap-4 md:grid-cols-4">
        <div class="rounded-lg border bg-white shadow-sm p-4">
          <p class="text-sm font-medium text-gray-600 mb-1">Total Records</p>
          <div class="text-2xl font-bold">{{ syncRecords.length }}</div>
        </div>
        <div class="rounded-lg border bg-white shadow-sm p-4">
          <p class="text-sm font-medium text-gray-600 mb-1">Success</p>
          <div class="text-2xl font-bold text-green-600">{{ syncStats.successfulSyncs }}</div>
        </div>
        <div class="rounded-lg border bg-white shadow-sm p-4">
          <p class="text-sm font-medium text-gray-600 mb-1">Failed</p>
          <div class="text-2xl font-bold text-red-600">{{ syncStats.failedSyncs }}</div>
        </div>
        <div class="rounded-lg border bg-white shadow-sm p-4">
          <p class="text-sm font-medium text-gray-600 mb-1">Pending</p>
          <div class="text-2xl font-bold text-yellow-600">{{ syncStats.pendingSyncs }}</div>
        </div>
      </div>

      <!-- Sync Filters -->
      <div class="rounded-lg border bg-white shadow-sm p-4">
        <div class="grid gap-3 md:grid-cols-2">
          <div class="relative">
            <Search class="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
            <input v-model="syncStaged.search" placeholder="Student name or ID..." class="w-full border rounded-md pl-9 pr-3 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-gray-300" />
          </div>
          <select v-model="syncStaged.grade" class="border rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-gray-300">
            <option value="">All Grades</option>
            <option v-for="g in syncGrades" :key="g" :value="g">{{ g }}</option>
          </select>
        </div>
        <div class="flex justify-end gap-2 mt-3">
          <button @click="clearSyncFilters" class="px-3 py-1.5 text-sm border rounded-md hover:bg-gray-50">Clear All</button>
          <button @click="applySyncFilters" class="px-3 py-1.5 text-sm bg-gray-900 text-white rounded-md hover:bg-gray-800">Apply Filters</button>
        </div>
      </div>

      <!-- Sync Table -->
      <div class="rounded-lg border bg-white shadow-sm overflow-hidden">
        <table class="w-full text-sm">
          <thead class="bg-gray-50 border-b">
            <tr>
              <th class="text-left px-4 py-3 font-medium text-gray-600">Student</th>
              <th class="text-left px-4 py-3 font-medium text-gray-600">Grade</th>
              <th class="text-left px-4 py-3 font-medium text-gray-600">Parent Information</th>
              <th class="text-left px-4 py-3 font-medium text-gray-600">Sync Status</th>
              <th class="text-left px-4 py-3 font-medium text-gray-600">Last Sync</th>
              <th class="text-left px-4 py-3 font-medium text-gray-600">Actions</th>
            </tr>
          </thead>
          <tbody class="divide-y">
            <tr v-for="rec in paginatedSync" :key="rec.id" class="hover:bg-gray-50">
              <td class="px-4 py-3">
                <div class="font-medium">{{ rec.studentName }}</div>
                <div class="text-xs text-gray-500">ID: {{ rec.studentId }}</div>
              </td>
              <td class="px-4 py-3">
                <span class="inline-flex items-center px-2 py-0.5 rounded border text-xs text-gray-600">{{ rec.gradeLevel }}</span>
              </td>
              <td class="px-4 py-3">
                <div class="font-medium">{{ rec.parentName }}</div>
                <div class="text-xs text-gray-500 flex items-center gap-1"><Mail class="w-3 h-3" />{{ rec.parentEmail }}</div>
              </td>
              <td class="px-4 py-3">
                <span class="inline-flex items-center gap-1 px-2 py-0.5 rounded text-xs font-medium" :class="syncStatusBadgeClass(rec.syncStatus)">
                  {{ rec.syncStatus.charAt(0).toUpperCase() + rec.syncStatus.slice(1) }}
                </span>
              </td>
              <td class="px-4 py-3 text-xs text-gray-600">
                <div>{{ rec.lastSyncDate.toLocaleDateString() }}</div>
                <div class="text-gray-400">{{ rec.lastSyncDate.toLocaleTimeString() }}</div>
              </td>
              <td class="px-4 py-3">
                <div class="flex gap-1">
                  <button @click="handleRetrySync(rec.id)" :disabled="retryingIds.has(rec.id) || isBulkSyncing" class="p-1.5 rounded hover:bg-blue-100 text-blue-600 disabled:opacity-50" title="Retry Sync">
                    <RefreshCw class="w-4 h-4" :class="{ 'animate-spin': retryingIds.has(rec.id) }" />
                  </button>
                  <button @click="openSyncDetail(rec)" class="p-1.5 rounded hover:bg-gray-100 text-gray-600" title="View Details">
                    <AlertCircle class="w-4 h-4" />
                  </button>
                </div>
              </td>
            </tr>
            <tr v-if="paginatedSync.length === 0">
              <td colspan="6" class="px-4 py-8 text-center text-gray-400">No sync records found</td>
            </tr>
          </tbody>
        </table>
        <div class="flex items-center justify-between px-4 py-3 border-t">
          <p class="text-xs text-gray-500">Showing {{ filteredSync.length === 0 ? 0 : syncStartIdx + 1 }}–{{ Math.min(syncEndIdx, filteredSync.length) }} of {{ filteredSync.length }}</p>
          <div v-if="syncTotalPages > 1" class="flex items-center gap-1">
            <button @click="syncPage > 1 && syncPage--" :disabled="syncPage === 1" class="p-1 rounded border disabled:opacity-40 hover:bg-gray-50"><ChevronLeft class="w-4 h-4" /></button>
            <span class="px-2 text-sm">{{ syncPage }} / {{ syncTotalPages }}</span>
            <button @click="syncPage < syncTotalPages && syncPage++" :disabled="syncPage === syncTotalPages" class="p-1 rounded border disabled:opacity-40 hover:bg-gray-50"><ChevronRight class="w-4 h-4" /></button>
          </div>
        </div>
      </div>
    </template>

    <!-- ══════ DIALOGS ══════ -->

    <!-- Status Toggle Confirm -->
    <div v-if="pendingToggleId" class="fixed inset-0 z-50 flex items-center justify-center">
      <div class="absolute inset-0 bg-black/50" @click="pendingToggleId = null" />
      <div class="relative bg-white rounded-lg shadow-xl w-full max-w-sm mx-4 p-6 space-y-4 z-10">
        <h3 class="font-semibold">Confirm Status Change</h3>
        <p class="text-sm text-gray-600" v-if="pendingUser">
          Change status of <strong>{{ pendingUser.firstName }} {{ pendingUser.lastName }}</strong> to
          <strong>{{ pendingUser.status === 'active' ? 'Inactive' : 'Active' }}</strong>?
        </p>
        <div class="flex justify-end gap-2">
          <button @click="pendingToggleId = null" class="px-4 py-2 text-sm border rounded-md hover:bg-gray-50">Cancel</button>
          <button @click="confirmToggle" class="px-4 py-2 text-sm bg-gray-900 text-white rounded-md hover:bg-gray-800">Confirm</button>
        </div>
      </div>
    </div>

    <!-- Create / Edit User -->
    <div v-if="userFormDialog" class="fixed inset-0 z-50 flex items-center justify-center">
      <div class="absolute inset-0 bg-black/50" @click="userFormDialog = false" />
      <div class="relative bg-white rounded-lg shadow-xl w-full max-w-3xl mx-4 z-10 max-h-[90vh] overflow-y-auto">
        <div class="flex items-center justify-between p-6 border-b">
          <h3 class="text-lg font-semibold flex items-center gap-2">
            <component :is="isEditing ? Pencil : UserPlus" class="w-5 h-5" />
            {{ isEditing ? 'Edit User' : 'Add New User' }}
          </h3>
          <button @click="userFormDialog = false" class="text-gray-400 hover:text-gray-600"><X class="w-5 h-5" /></button>
        </div>
        <div class="p-6 space-y-4 text-sm">
          <div class="grid grid-cols-2 gap-4">
            <div class="space-y-1">
              <label class="font-medium">First Name <span class="text-red-500">*</span></label>
              <input v-model="form.firstName" placeholder="John" class="w-full border rounded-md px-3 py-2 text-sm" :class="{ 'border-red-500': formErrors.firstName }" />
              <p v-if="formErrors.firstName" class="text-xs text-red-500">{{ formErrors.firstName }}</p>
            </div>
            <div class="space-y-1">
              <label class="font-medium">Last Name <span class="text-red-500">*</span></label>
              <input v-model="form.lastName" placeholder="Smith" class="w-full border rounded-md px-3 py-2 text-sm" :class="{ 'border-red-500': formErrors.lastName }" />
              <p v-if="formErrors.lastName" class="text-xs text-red-500">{{ formErrors.lastName }}</p>
            </div>
          </div>
          <div class="space-y-1">
            <label class="font-medium">Email <span class="text-red-500">*</span></label>
            <input v-model="form.email" type="email" placeholder="john.smith@sisb.ac.th" class="w-full border rounded-md px-3 py-2 text-sm" :class="{ 'border-red-500': formErrors.email }" />
            <p v-if="formErrors.email" class="text-xs text-red-500">{{ formErrors.email }}</p>
          </div>
          <div class="space-y-1">
            <label class="font-medium">Phone</label>
            <input v-model="form.phone" placeholder="+66 81 234 5678" class="w-full border rounded-md px-3 py-2 text-sm" />
          </div>
          <div class="space-y-1">
            <label class="font-medium flex items-center gap-1"><MapPin class="w-4 h-4" />Location <span class="text-red-500">*</span></label>
            <div class="border rounded-md p-3 grid grid-cols-2 gap-2" :class="{ 'border-red-500': formErrors.locations }">
              <label v-for="loc in AVAILABLE_LOCATIONS" :key="loc.id" class="flex items-center gap-2 cursor-pointer text-sm">
                <input type="checkbox" :value="loc.id" v-model="form.locations" class="rounded" />
                {{ loc.label }} ({{ loc.code }})
              </label>
            </div>
            <p v-if="formErrors.locations" class="text-xs text-red-500">{{ formErrors.locations }}</p>
          </div>
          <div class="grid grid-cols-2 gap-4">
            <div class="space-y-1">
              <label class="font-medium">Role</label>
              <select v-model="form.role" @change="onRoleChange" class="w-full border rounded-md px-3 py-2 text-sm">
                <option value="admin">Administrator</option>
                <option value="manager">Manager</option>
                <option value="staff">Staff</option>
                <option value="viewer">Viewer</option>
              </select>
            </div>
            <div class="space-y-1">
              <label class="font-medium">Status</label>
              <select v-model="form.status" class="w-full border rounded-md px-3 py-2 text-sm">
                <option value="active">Active</option>
                <option value="inactive">Inactive</option>
              </select>
            </div>
          </div>
          <!-- Permissions -->
          <div class="space-y-2">
            <div class="flex items-center justify-between">
              <label class="font-medium flex items-center gap-1"><Shield class="w-4 h-4" />Permissions</label>
              <div class="flex items-center gap-2">
                <span v-if="isPermissionsCustomized" class="inline-flex items-center px-2 py-0.5 rounded border text-xs text-orange-600 border-orange-300 bg-orange-50">Customized</span>
                <button @click="resetPermissions" class="text-xs px-2 py-1 border rounded hover:bg-gray-50">Reset to Default</button>
              </div>
            </div>
            <div class="border rounded-md overflow-hidden">
              <table class="w-full text-sm">
                <thead class="bg-gray-50">
                  <tr>
                    <th class="text-left p-3 font-medium">Module</th>
                    <th class="text-center p-3 font-medium w-20">View</th>
                    <th class="text-center p-3 font-medium w-20">Edit</th>
                    <th class="text-center p-3 font-medium w-20">Delete</th>
                  </tr>
                </thead>
                <tbody>
                  <tr v-for="mod in visibleModules" :key="mod.id" class="border-t">
                    <td class="p-3">{{ mod.label }}</td>
                    <td class="text-center p-3">
                      <button v-if="mod.allowedLevels.includes('view')" @click="togglePerm(mod.id, 'view')" :class="['relative inline-flex h-5 w-9 items-center rounded-full transition-colors', hasLevel(mod.id, 'view') ? 'bg-green-500' : 'bg-gray-300']">
                        <span :class="['inline-block h-3 w-3 transform rounded-full bg-white transition-transform', hasLevel(mod.id, 'view') ? 'translate-x-5' : 'translate-x-1']" />
                      </button>
                      <span v-else class="text-gray-300">—</span>
                    </td>
                    <td class="text-center p-3">
                      <button v-if="mod.allowedLevels.includes('edit')" @click="togglePerm(mod.id, 'edit')" :class="['relative inline-flex h-5 w-9 items-center rounded-full transition-colors', hasLevel(mod.id, 'edit') ? 'bg-green-500' : 'bg-gray-300']">
                        <span :class="['inline-block h-3 w-3 transform rounded-full bg-white transition-transform', hasLevel(mod.id, 'edit') ? 'translate-x-5' : 'translate-x-1']" />
                      </button>
                      <span v-else class="text-gray-300">—</span>
                    </td>
                    <td class="text-center p-3">
                      <button v-if="mod.allowedLevels.includes('delete')" @click="togglePerm(mod.id, 'delete')" :class="['relative inline-flex h-5 w-9 items-center rounded-full transition-colors', hasLevel(mod.id, 'delete') ? 'bg-green-500' : 'bg-gray-300']">
                        <span :class="['inline-block h-3 w-3 transform rounded-full bg-white transition-transform', hasLevel(mod.id, 'delete') ? 'translate-x-5' : 'translate-x-1']" />
                      </button>
                      <span v-else class="text-gray-300">—</span>
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        </div>
        <div class="flex justify-end gap-2 px-6 py-4 border-t">
          <button @click="userFormDialog = false" class="px-4 py-2 text-sm border rounded-md hover:bg-gray-50">Cancel</button>
          <button @click="isEditing ? handleUpdateUser() : handleCreateUser()" class="px-4 py-2 text-sm bg-gray-900 text-white rounded-md hover:bg-gray-800">
            {{ isEditing ? 'Save Changes' : 'Create User' }}
          </button>
        </div>
      </div>
    </div>

    <!-- Delete User -->
    <div v-if="deleteUserDialog" class="fixed inset-0 z-50 flex items-center justify-center">
      <div class="absolute inset-0 bg-black/50" @click="deleteUserDialog = false" />
      <div class="relative bg-white rounded-lg shadow-xl w-full max-w-sm mx-4 p-6 space-y-4 z-10">
        <h3 class="font-semibold text-red-600 flex items-center gap-2"><Trash2 class="w-5 h-5" />Delete User</h3>
        <p class="text-sm text-gray-600">Are you sure you want to delete this user? This action cannot be undone.</p>
        <div v-if="selectedUser" class="bg-gray-50 rounded p-3 space-y-1 text-sm">
          <div class="font-medium">{{ selectedUser.firstName }} {{ selectedUser.lastName }}</div>
          <div class="text-gray-500">{{ selectedUser.email }}</div>
          <span class="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium" :class="roleBadgeClass(selectedUser.role)">{{ roleLabel(selectedUser.role) }}</span>
        </div>
        <div class="flex justify-end gap-2">
          <button @click="deleteUserDialog = false" class="px-4 py-2 text-sm border rounded-md hover:bg-gray-50">Cancel</button>
          <button @click="confirmDeleteUser" class="px-4 py-2 text-sm bg-red-600 text-white rounded-md hover:bg-red-700">Delete User</button>
        </div>
      </div>
    </div>

    <!-- Sync Detail -->
    <div v-if="syncDetailDialog" class="fixed inset-0 z-50 flex items-center justify-center">
      <div class="absolute inset-0 bg-black/50" @click="syncDetailDialog = false" />
      <div class="relative bg-white rounded-lg shadow-xl w-full max-w-xl mx-4 z-10">
        <div class="flex items-center justify-between p-6 border-b">
          <h3 class="text-lg font-semibold flex items-center gap-2"><Database class="w-5 h-5" />Sync Details</h3>
          <button @click="syncDetailDialog = false" class="text-gray-400 hover:text-gray-600"><X class="w-5 h-5" /></button>
        </div>
        <div v-if="selectedSync" class="p-6 space-y-5 text-sm">
          <div class="bg-gray-50 rounded-xl p-5 space-y-4">
            <div class="flex items-center justify-between">
              <div>
                <div class="font-semibold text-lg">{{ selectedSync.studentName }}</div>
                <div class="text-xs text-gray-500 mt-1">ID: {{ selectedSync.studentId }}</div>
              </div>
              <span class="inline-flex items-center gap-1 px-2 py-0.5 rounded text-xs font-medium" :class="syncStatusBadgeClass(selectedSync.syncStatus)">
                {{ selectedSync.syncStatus.charAt(0).toUpperCase() + selectedSync.syncStatus.slice(1) }}
              </span>
            </div>
            <div class="grid grid-cols-2 gap-3">
              <div class="bg-white rounded-lg p-3 text-center">
                <div class="text-xs text-gray-500 mb-1">Grade</div>
                <div class="text-sm font-medium">{{ selectedSync.gradeLevel }}</div>
              </div>
              <div class="bg-white rounded-lg p-3 text-center">
                <div class="text-xs text-gray-500 mb-1">Source</div>
                <div class="text-sm font-medium capitalize">{{ selectedSync.syncSource }}</div>
              </div>
            </div>
          </div>
          <div class="space-y-2">
            <h4 class="font-semibold flex items-center gap-2"><Users class="w-4 h-4 text-gray-400" />Parent Information</h4>
            <div class="bg-gray-50 rounded-lg p-4 space-y-2">
              <div class="flex justify-between"><span class="text-gray-500">Name</span><span class="font-medium">{{ selectedSync.parentName }}</span></div>
              <div class="flex justify-between"><span class="text-gray-500">Email</span><span>{{ selectedSync.parentEmail }}</span></div>
            </div>
          </div>
          <div class="space-y-2">
            <h4 class="font-semibold flex items-center gap-2"><Database class="w-4 h-4 text-gray-400" />Field Sync Status</h4>
            <div class="grid grid-cols-2 gap-2">
              <div v-for="field in syncFields" :key="field.key" class="flex items-center justify-between bg-gray-50 rounded-lg px-4 py-3">
                <span class="text-sm">{{ field.label }}</span>
                <span class="inline-flex items-center px-2 py-0.5 rounded border text-xs font-medium" :class="fieldStatusBadgeClass(selectedSync.dataFields[field.key])">
                  {{ selectedSync.dataFields[field.key].charAt(0).toUpperCase() + selectedSync.dataFields[field.key].slice(1) }}
                </span>
              </div>
            </div>
          </div>
          <div v-if="selectedSync.errorMessage" class="p-4 bg-red-50 border border-red-200 rounded-xl">
            <div class="flex items-center gap-2 text-red-800 font-semibold text-sm mb-2"><AlertCircle class="w-4 h-4" />Error Details</div>
            <p class="text-sm text-red-600">{{ selectedSync.errorMessage }}</p>
          </div>
          <div class="flex items-center gap-2 text-xs text-gray-500 bg-gray-50 rounded-lg px-4 py-3">
            <Clock class="w-3.5 h-3.5" />
            Last synced: {{ selectedSync.lastSyncDate.toLocaleString() }}
          </div>
        </div>
        <div class="flex justify-end gap-2 px-6 py-4 border-t">
          <button @click="syncDetailDialog = false" class="px-4 py-2 text-sm border rounded-md hover:bg-gray-50">Close</button>
          <button @click="() => { handleRetrySync(selectedSync!.id); syncDetailDialog = false }" :disabled="retryingIds.has(selectedSync?.id ?? '')" class="flex items-center gap-2 px-4 py-2 text-sm bg-gray-900 text-white rounded-md hover:bg-gray-800 disabled:opacity-50">
            <RefreshCw class="w-4 h-4" />
            Sync Now
          </button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, markRaw } from 'vue'
import { Users, Database, Search, UserPlus, Pencil, Trash2, Mail, Phone, Calendar, Shield, MapPin, RefreshCw, AlertCircle, Clock, X, ChevronLeft, ChevronRight } from 'lucide-vue-next'
import { toast } from 'vue-sonner'

type PermissionLevel = 'view' | 'edit' | 'delete'
interface ModulePermission { moduleId: string; levels: PermissionLevel[] }
interface User {
  id: string; firstName: string; lastName: string; email: string; phone: string
  role: 'admin' | 'manager' | 'staff' | 'viewer'; status: 'active' | 'inactive'
  locations: string[]; createdAt: Date; lastLogin?: Date
  permissions: ModulePermission[]; isCustomPermissions?: boolean
}
interface SyncRecord {
  id: string; studentId: string; studentName: string; gradeLevel: string; location: string
  syncStatus: 'success' | 'failed' | 'pending' | 'partial'; lastSyncDate: Date; syncSource: 'schoolbase'
  parentName: string; parentEmail: string
  dataFields: { personalInfo: string; academicInfo: string; parentInfo: string; financialInfo: string }
  errorMessage?: string; retryCount: number
}

const AVAILABLE_LOCATIONS = [
  { id: 'PU', label: 'SISB Pracha Uthit', code: 'PU' },
  { id: 'SV', label: 'SISB Suvarnabhumi', code: 'SV' },
  { id: 'TB', label: 'SISB Thonburi', code: 'TB' },
  { id: 'CM', label: 'SISB Chiang Mai', code: 'CM' },
  { id: 'NB', label: 'SISB Nonthaburi', code: 'NB' },
  { id: 'RY', label: 'SISB Rayong', code: 'RY' },
]

const AVAILABLE_MODULES = [
  { id: 'tuition', label: 'Tuition Management', allowedLevels: ['view', 'edit', 'delete'] as PermissionLevel[] },
  { id: 'afterschool', label: 'ECA & EAS', allowedLevels: ['view', 'edit', 'delete'] as PermissionLevel[] },
  { id: 'events', label: 'Event & Exam', allowedLevels: ['view', 'edit', 'delete'] as PermissionLevel[] },
  { id: 'summer', label: 'Camp', allowedLevels: ['view', 'edit', 'delete'] as PermissionLevel[] },
  { id: 'field-trips', label: 'Trip', allowedLevels: ['view', 'edit', 'delete'] as PermissionLevel[] },
  { id: 'invoice', label: 'Invoice Management', allowedLevels: ['view', 'edit', 'delete'] as PermissionLevel[] },
  { id: 'email', label: 'Email Notifications', allowedLevels: ['view', 'edit'] as PermissionLevel[] },
  { id: 'reports', label: 'Reports & Analytics', allowedLevels: ['view'] as PermissionLevel[] },
  { id: 'users', label: 'User Management', allowedLevels: ['view', 'edit'] as PermissionLevel[], adminOnly: true },
]

const ROLE_DEFAULT_PERMS: Record<string, ModulePermission[]> = {
  admin: AVAILABLE_MODULES.map(m => ({ moduleId: m.id, levels: [...m.allowedLevels] })),
  manager: [
    { moduleId: 'tuition', levels: ['view', 'edit'] }, { moduleId: 'afterschool', levels: ['view', 'edit'] },
    { moduleId: 'events', levels: ['view', 'edit'] }, { moduleId: 'summer', levels: ['view', 'edit'] },
    { moduleId: 'field-trips', levels: ['view', 'edit'] }, { moduleId: 'invoice', levels: ['view', 'edit'] },
    { moduleId: 'email', levels: ['view', 'edit'] }, { moduleId: 'reports', levels: ['view'] }, { moduleId: 'users', levels: [] },
  ],
  staff: [
    { moduleId: 'tuition', levels: ['view'] }, { moduleId: 'afterschool', levels: ['view'] }, { moduleId: 'events', levels: ['view'] },
    { moduleId: 'summer', levels: ['view'] }, { moduleId: 'field-trips', levels: ['view'] }, { moduleId: 'invoice', levels: ['view'] },
    { moduleId: 'email', levels: ['view'] }, { moduleId: 'reports', levels: ['view'] }, { moduleId: 'users', levels: [] },
  ],
  viewer: [
    { moduleId: 'tuition', levels: ['view'] }, { moduleId: 'afterschool', levels: ['view'] }, { moduleId: 'events', levels: ['view'] },
    { moduleId: 'summer', levels: ['view'] }, { moduleId: 'field-trips', levels: ['view'] }, { moduleId: 'invoice', levels: [] },
    { moduleId: 'email', levels: [] }, { moduleId: 'reports', levels: ['view'] }, { moduleId: 'users', levels: [] },
  ],
}

const getDefaultPerms = (role: string): ModulePermission[] => JSON.parse(JSON.stringify(ROLE_DEFAULT_PERMS[role] || []))

const tabs = [
  { id: 'users', label: 'Users', icon: markRaw(Users) },
  { id: 'student-sync', label: 'Student Sync Status', icon: markRaw(Database) },
]

const activeTab = ref('users')

// ─── USERS ─────────────────────────────────────────────────────────────────
const users = ref<User[]>([
  { id: '1', firstName: 'John', lastName: 'Smith', email: 'john.smith@sisb.ac.th', phone: '+66 81 234 5678', role: 'admin', status: 'active', locations: ['PU', 'SV', 'TB', 'CM', 'NB', 'RY'], createdAt: new Date('2024-01-15'), lastLogin: new Date('2025-10-14T09:30:00'), permissions: getDefaultPerms('admin') },
  { id: '2', firstName: 'Sarah', lastName: 'Johnson', email: 'sarah.johnson@sisb.ac.th', phone: '+66 82 345 6789', role: 'manager', status: 'active', locations: ['PU', 'SV', 'TB'], createdAt: new Date('2024-02-20'), lastLogin: new Date('2025-10-13T14:20:00'), permissions: getDefaultPerms('manager') },
  { id: '3', firstName: 'Michael', lastName: 'Chen', email: 'michael.chen@sisb.ac.th', phone: '+66 83 456 7890', role: 'staff', status: 'active', locations: ['PU'], createdAt: new Date('2024-03-10'), lastLogin: new Date('2025-10-14T08:15:00'), permissions: [{ moduleId: 'tuition', levels: ['view', 'edit'] }, { moduleId: 'afterschool', levels: ['view'] }, { moduleId: 'events', levels: ['view'] }, { moduleId: 'summer', levels: ['view'] }, { moduleId: 'invoice', levels: ['view'] }, { moduleId: 'email', levels: ['view'] }, { moduleId: 'reports', levels: ['view'] }, { moduleId: 'users', levels: [] }], isCustomPermissions: true },
  { id: '4', firstName: 'Emily', lastName: 'Davis', email: 'emily.davis@sisb.ac.th', phone: '+66 84 567 8901', role: 'staff', status: 'active', locations: ['CM', 'RY'], createdAt: new Date('2024-04-05'), lastLogin: new Date('2025-10-12T16:45:00'), permissions: getDefaultPerms('staff') },
  { id: '5', firstName: 'David', lastName: 'Wilson', email: 'david.wilson@sisb.ac.th', phone: '+66 85 678 9012', role: 'viewer', status: 'inactive', locations: ['NB'], createdAt: new Date('2024-05-12'), lastLogin: new Date('2025-09-20T10:30:00'), permissions: getDefaultPerms('viewer') },
])

const staged = ref({ search: '', role: '', status: '' })
const appliedFilters = ref({ search: '', role: '', status: '' })
const sortField = ref<'name' | 'date' | null>(null)
const sortDir = ref<'asc' | 'desc'>('asc')
const userPage = ref(1)
const PER_PAGE = 10

const filteredUsers = computed(() => {
  let list = users.value.filter(u => {
    if (appliedFilters.value.search) {
      const q = appliedFilters.value.search.toLowerCase()
      if (!(u.firstName + ' ' + u.lastName).toLowerCase().includes(q) && !u.email.toLowerCase().includes(q)) return false
    }
    if (appliedFilters.value.role && u.role !== appliedFilters.value.role) return false
    if (appliedFilters.value.status && u.status !== appliedFilters.value.status) return false
    return true
  })
  if (sortField.value) {
    list = [...list].sort((a, b) => {
      const dir = sortDir.value === 'asc' ? 1 : -1
      if (sortField.value === 'name') return dir * (`${a.firstName} ${a.lastName}`).localeCompare(`${b.firstName} ${b.lastName}`)
      if (sortField.value === 'date') return dir * (a.createdAt.getTime() - b.createdAt.getTime())
      return 0
    })
  }
  return list
})

const userTotalPages = computed(() => Math.max(1, Math.ceil(filteredUsers.value.length / PER_PAGE)))
const userStartIdx = computed(() => (userPage.value - 1) * PER_PAGE)
const userEndIdx = computed(() => userStartIdx.value + PER_PAGE)
const paginatedUsers = computed(() => filteredUsers.value.slice(userStartIdx.value, userEndIdx.value))

const summaryStats = computed(() => ({
  totalUsers: users.value.length,
  activeUsers: users.value.filter(u => u.status === 'active').length,
  admins: users.value.filter(u => u.role === 'admin').length,
  managers: users.value.filter(u => u.role === 'manager').length,
  staff: users.value.filter(u => u.role === 'staff').length,
}))

function applyFilters() { appliedFilters.value = { ...staged.value }; userPage.value = 1 }
function clearFilters() { staged.value = { search: '', role: '', status: '' }; appliedFilters.value = { search: '', role: '', status: '' }; userPage.value = 1 }

function toggleSort(field: 'name' | 'date') {
  if (sortField.value === field) sortDir.value = sortDir.value === 'asc' ? 'desc' : 'asc'
  else { sortField.value = field; sortDir.value = 'asc' }
}

function sortIcon(field: string) {
  if (sortField.value !== field) return markRaw({ render: () => null }) // placeholder
  return markRaw({ render: () => null }) // simplified — just use text arrow
}

function roleBadgeClass(role: string) {
  return { admin: 'bg-purple-100 text-purple-700', manager: 'bg-blue-100 text-blue-700', staff: 'bg-green-100 text-green-700', viewer: 'bg-gray-100 text-gray-700' }[role] ?? 'bg-gray-100 text-gray-700'
}
function roleLabel(role: string) {
  return { admin: 'Administrator', manager: 'Manager', staff: 'Staff', viewer: 'Viewer' }[role] ?? role
}

// Toggle status
const pendingToggleId = ref<string | null>(null)
const pendingUser = computed(() => users.value.find(u => u.id === pendingToggleId.value))
function confirmToggle() {
  if (!pendingToggleId.value) return
  const user = users.value.find(u => u.id === pendingToggleId.value)
  if (user) {
    user.status = user.status === 'active' ? 'inactive' : 'active'
    toast.success(`${user.firstName} ${user.lastName} is now ${user.status}`)
  }
  pendingToggleId.value = null
}

// Create/Edit dialog
const userFormDialog = ref(false)
const isEditing = ref(false)
const selectedUser = ref<User | null>(null)
const form = ref({ firstName: '', lastName: '', email: '', phone: '', role: 'staff' as User['role'], status: 'active' as User['status'], locations: [] as string[], permissions: getDefaultPerms('staff') })
const formErrors = ref<{ firstName?: string; lastName?: string; email?: string; locations?: string }>({})

const visibleModules = computed(() => AVAILABLE_MODULES.filter(m => !('adminOnly' in m) || form.value.role === 'admin'))

const isPermissionsCustomized = computed(() => {
  const defaults = getDefaultPerms(form.value.role)
  for (const mod of AVAILABLE_MODULES) {
    const cur = form.value.permissions.find(p => p.moduleId === mod.id)?.levels ?? []
    const def = defaults.find(p => p.moduleId === mod.id)?.levels ?? []
    if (cur.length !== def.length || !cur.every(l => def.includes(l))) return true
  }
  return false
})

function hasLevel(moduleId: string, level: PermissionLevel) {
  return form.value.permissions.find(p => p.moduleId === moduleId)?.levels.includes(level) ?? false
}

function togglePerm(moduleId: string, level: PermissionLevel) {
  const perm = form.value.permissions.find(p => p.moduleId === moduleId)
  if (!perm) return
  const has = perm.levels.includes(level)
  if (has) {
    if (level === 'view') perm.levels = []
    else if (level === 'edit') perm.levels = perm.levels.filter(l => l !== 'edit' && l !== 'delete')
    else perm.levels = perm.levels.filter(l => l !== level)
  } else {
    if (level === 'delete') perm.levels = ['view', 'edit', 'delete']
    else if (level === 'edit') perm.levels = [...new Set([...perm.levels, 'view', 'edit'])] as PermissionLevel[]
    else perm.levels = [...new Set([...perm.levels, level])] as PermissionLevel[]
  }
}

function onRoleChange() {
  form.value.permissions = getDefaultPerms(form.value.role)
}

function resetPermissions() {
  form.value.permissions = getDefaultPerms(form.value.role)
}

function openCreate() {
  isEditing.value = false
  selectedUser.value = null
  form.value = { firstName: '', lastName: '', email: '', phone: '', role: 'staff', status: 'active', locations: [], permissions: getDefaultPerms('staff') }
  formErrors.value = {}
  userFormDialog.value = true
}

function openEdit(user: User) {
  isEditing.value = true
  selectedUser.value = user
  form.value = { firstName: user.firstName, lastName: user.lastName, email: user.email, phone: user.phone, role: user.role, status: user.status, locations: [...user.locations], permissions: JSON.parse(JSON.stringify(user.permissions)) }
  formErrors.value = {}
  userFormDialog.value = true
}

function validateForm() {
  const errors: typeof formErrors.value = {}
  if (!form.value.firstName.trim()) errors.firstName = 'First name is required'
  if (!form.value.lastName.trim()) errors.lastName = 'Last name is required'
  if (!form.value.email.trim()) errors.email = 'Email is required'
  if (form.value.locations.length === 0) errors.locations = 'Please select at least one location'
  formErrors.value = errors
  return Object.keys(errors).length === 0
}

function handleCreateUser() {
  if (!validateForm()) return
  const newUser: User = {
    id: String(Date.now()),
    firstName: form.value.firstName,
    lastName: form.value.lastName,
    email: form.value.email,
    phone: form.value.phone,
    role: form.value.role,
    status: form.value.status,
    locations: [...form.value.locations],
    permissions: JSON.parse(JSON.stringify(form.value.permissions)),
    createdAt: new Date(),
  }
  users.value.push(newUser)
  userFormDialog.value = false
  toast.success(`User ${form.value.firstName} ${form.value.lastName} created successfully`)
}

function handleUpdateUser() {
  if (!validateForm() || !selectedUser.value) return
  const idx = users.value.findIndex(u => u.id === selectedUser.value!.id)
  if (idx >= 0) {
    users.value[idx] = { ...users.value[idx], ...form.value, permissions: JSON.parse(JSON.stringify(form.value.permissions)) }
  }
  userFormDialog.value = false
  toast.success(`User ${form.value.firstName} ${form.value.lastName} updated successfully`)
}

const deleteUserDialog = ref(false)
function openDeleteUser(user: User) { selectedUser.value = user; deleteUserDialog.value = true }
function confirmDeleteUser() {
  if (!selectedUser.value) return
  users.value = users.value.filter(u => u.id !== selectedUser.value!.id)
  toast.success(`User ${selectedUser.value.firstName} ${selectedUser.value.lastName} deleted successfully`)
  deleteUserDialog.value = false
}

// ─── STUDENT SYNC ──────────────────────────────────────────────────────────
const syncRecords = ref<SyncRecord[]>([
  { id: '1', studentId: 'STD001', studentName: 'Somchai Jaidee', gradeLevel: 'Grade 10', location: 'PU', syncStatus: 'success', lastSyncDate: new Date('2025-10-14T08:30:00'), syncSource: 'schoolbase', parentName: 'Prasert Jaidee', parentEmail: 'prasert.j@email.com', dataFields: { personalInfo: 'synced', academicInfo: 'synced', parentInfo: 'synced', financialInfo: 'synced' }, retryCount: 0 },
  { id: '2', studentId: 'STD002', studentName: 'Nida Wongsawat', gradeLevel: 'Grade 9', location: 'SV', syncStatus: 'failed', lastSyncDate: new Date('2025-10-14T07:15:00'), syncSource: 'schoolbase', parentName: 'Somsri Wongsawat', parentEmail: 'somsri.w@email.com', dataFields: { personalInfo: 'synced', academicInfo: 'synced', parentInfo: 'failed', financialInfo: 'synced' }, errorMessage: 'Parent contact information incomplete', retryCount: 2 },
  { id: '3', studentId: 'STD003', studentName: 'Pattana Srisawat', gradeLevel: 'Grade 11', location: 'TB', syncStatus: 'partial', lastSyncDate: new Date('2025-10-14T06:45:00'), syncSource: 'schoolbase', parentName: 'Wanchai Srisawat', parentEmail: 'wanchai.s@email.com', dataFields: { personalInfo: 'synced', academicInfo: 'synced', parentInfo: 'synced', financialInfo: 'pending' }, errorMessage: 'Financial records sync delayed', retryCount: 1 },
  { id: '4', studentId: 'STD004', studentName: 'Apinya Thongchai', gradeLevel: 'Grade 8', location: 'CM', syncStatus: 'success', lastSyncDate: new Date('2025-10-13T16:20:00'), syncSource: 'schoolbase', parentName: 'Narong Thongchai', parentEmail: 'narong.t@email.com', dataFields: { personalInfo: 'synced', academicInfo: 'synced', parentInfo: 'synced', financialInfo: 'synced' }, retryCount: 0 },
  { id: '5', studentId: 'STD005', studentName: 'Wuttichai Pongpat', gradeLevel: 'Grade 12', location: 'NB', syncStatus: 'pending', lastSyncDate: new Date('2025-10-14T09:00:00'), syncSource: 'schoolbase', parentName: 'Sombat Pongpat', parentEmail: 'sombat.p@email.com', dataFields: { personalInfo: 'pending', academicInfo: 'pending', parentInfo: 'pending', financialInfo: 'pending' }, retryCount: 0 },
  { id: '6', studentId: 'STD006', studentName: 'Siriporn Kaewkong', gradeLevel: 'Grade 7', location: 'RY', syncStatus: 'success', lastSyncDate: new Date('2025-10-14T08:00:00'), syncSource: 'schoolbase', parentName: 'Pichai Kaewkong', parentEmail: 'pichai.k@email.com', dataFields: { personalInfo: 'synced', academicInfo: 'synced', parentInfo: 'synced', financialInfo: 'synced' }, retryCount: 0 },
  { id: '7', studentId: 'STD007', studentName: 'Kittipat Rattana', gradeLevel: 'Grade 10', location: 'PU', syncStatus: 'failed', lastSyncDate: new Date('2025-10-13T14:30:00'), syncSource: 'schoolbase', parentName: 'Anurak Rattana', parentEmail: 'anurak.r@email.com', dataFields: { personalInfo: 'synced', academicInfo: 'failed', parentInfo: 'synced', financialInfo: 'synced' }, errorMessage: 'Grade level mismatch in SchoolBase', retryCount: 3 },
])

const syncStaged = ref({ search: '', grade: '' })
const syncApplied = ref({ search: '', grade: '' })
const syncPage = ref(1)
const syncGrades = computed(() => [...new Set(syncRecords.value.map(r => r.gradeLevel))].sort((a, b) => parseInt(a.replace(/\D/g, '')) - parseInt(b.replace(/\D/g, ''))))

const filteredSync = computed(() => {
  return syncRecords.value.filter(r => {
    if (syncApplied.value.search) {
      const q = syncApplied.value.search.toLowerCase()
      if (!r.studentName.toLowerCase().includes(q) && !r.studentId.toLowerCase().includes(q)) return false
    }
    if (syncApplied.value.grade && r.gradeLevel !== syncApplied.value.grade) return false
    return true
  })
})

const syncTotalPages = computed(() => Math.max(1, Math.ceil(filteredSync.value.length / PER_PAGE)))
const syncStartIdx = computed(() => (syncPage.value - 1) * PER_PAGE)
const syncEndIdx = computed(() => syncStartIdx.value + PER_PAGE)
const paginatedSync = computed(() => filteredSync.value.slice(syncStartIdx.value, syncEndIdx.value))

const syncStats = computed(() => ({
  totalRecords: syncRecords.value.length,
  successfulSyncs: syncRecords.value.filter(r => r.syncStatus === 'success').length,
  failedSyncs: syncRecords.value.filter(r => r.syncStatus === 'failed').length,
  pendingSyncs: syncRecords.value.filter(r => r.syncStatus === 'pending').length,
  partialSyncs: syncRecords.value.filter(r => r.syncStatus === 'partial').length,
}))

function applySyncFilters() { syncApplied.value = { ...syncStaged.value }; syncPage.value = 1 }
function clearSyncFilters() { syncStaged.value = { search: '', grade: '' }; syncApplied.value = { search: '', grade: '' }; syncPage.value = 1 }

function syncStatusBadgeClass(status: string) {
  return { success: 'bg-green-100 text-green-700', failed: 'bg-red-100 text-red-700', pending: 'bg-yellow-100 text-yellow-700', partial: 'bg-orange-100 text-orange-700' }[status] ?? 'bg-gray-100 text-gray-700'
}

function fieldStatusBadgeClass(status: string) {
  return { synced: 'bg-green-50 text-green-600 border-green-300', failed: 'bg-red-50 text-red-600 border-red-300', pending: 'bg-yellow-50 text-yellow-600 border-yellow-300' }[status] ?? 'bg-gray-100 text-gray-600'
}

const syncFields = [
  { key: 'personalInfo' as const, label: 'Personal Info' },
  { key: 'academicInfo' as const, label: 'Academic Info' },
  { key: 'parentInfo' as const, label: 'Parent Info' },
  { key: 'financialInfo' as const, label: 'Financial Info' },
]

const retryingIds = ref(new Set<string>())
const isBulkSyncing = ref(false)
const lastBulkSyncDate = ref<Date | null>(new Date(Date.now() - 2 * 60 * 60 * 1000))

function updateSyncRecord(id: string, updates: Partial<SyncRecord>) {
  const idx = syncRecords.value.findIndex(r => r.id === id)
  if (idx >= 0) syncRecords.value[idx] = { ...syncRecords.value[idx], ...updates }
}

function handleRetrySync(recordId: string) {
  const rec = syncRecords.value.find(r => r.id === recordId)
  if (!rec) return
  retryingIds.value.add(recordId)
  updateSyncRecord(recordId, { syncStatus: 'pending', lastSyncDate: new Date() })
  toast.info(`Retrying sync for ${rec.studentName}...`)
  setTimeout(() => {
    const success = Math.random() > 0.2
    updateSyncRecord(recordId, {
      syncStatus: success ? 'success' : 'failed',
      retryCount: rec.retryCount + 1,
      lastSyncDate: new Date(),
      dataFields: success ? { personalInfo: 'synced', academicInfo: 'synced', parentInfo: 'synced', financialInfo: 'synced' } : rec.dataFields,
      errorMessage: success ? undefined : rec.errorMessage,
    })
    retryingIds.value.delete(recordId)
    if (success) toast.success(`${rec.studentName} synced successfully`)
    else toast.error(`Sync failed for ${rec.studentName}`)
  }, 2000)
}

function handleBulkSync() {
  const toSync = syncRecords.value.filter(r => r.syncStatus !== 'success')
  if (toSync.length === 0) { toast.info('All records are already synced'); return }
  isBulkSyncing.value = true
  toast.info(`Syncing ${toSync.length} records from SchoolBase...`)
  toSync.forEach(r => updateSyncRecord(r.id, { syncStatus: 'pending', lastSyncDate: new Date() }))
  setTimeout(() => {
    let successCount = 0
    toSync.forEach(r => {
      const success = Math.random() > 0.15
      if (success) successCount++
      updateSyncRecord(r.id, {
        syncStatus: success ? 'success' : 'failed',
        retryCount: r.retryCount + 1,
        lastSyncDate: new Date(),
        dataFields: success ? { personalInfo: 'synced', academicInfo: 'synced', parentInfo: 'synced', financialInfo: 'synced' } : r.dataFields,
        errorMessage: success ? undefined : r.errorMessage,
      })
    })
    isBulkSyncing.value = false
    lastBulkSyncDate.value = new Date()
    toast.success(`Bulk sync complete: ${successCount}/${toSync.length} successful`)
  }, 3000)
}

const syncDetailDialog = ref(false)
const selectedSync = ref<SyncRecord | null>(null)
function openSyncDetail(rec: SyncRecord) { selectedSync.value = rec; syncDetailDialog.value = true }
</script>
