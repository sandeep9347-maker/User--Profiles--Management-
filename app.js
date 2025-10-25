let users = [];
let currentEditId = null;

document.addEventListener('DOMContentLoaded', function() {
    loadUsers();
    setupEventListeners();
    simulateLoading();
});

function setupEventListeners() {
    document.getElementById('searchInput').addEventListener('input', filterUsers);
    document.getElementById('statusFilter').addEventListener('change', filterUsers);
    document.getElementById('roleFilter').addEventListener('change', filterUsers);
}

function simulateLoading() {
    setTimeout(() => {
        document.getElementById('loadingState').style.display = 'none';
        renderUsers();
    }, 1000);
}

function loadUsers() {
    if (users.length === 0) {
        users = [
            {
                id: 1,
                name: 'Sarah Johnson',
                email: 'sarah.j@company.com',
                role: 'Admin',
                status: 'Active',
                joinedDate: '2024-01-10'
            },
            {
                id: 2,
                name: 'Michael Chen',
                email: 'michael.chen@company.com',
                role: 'Manager',
                status: 'Active',
                joinedDate: '2024-02-15'
            },
            {
                id: 3,
                name: 'Emily Davis',
                email: 'emily.d@company.com',
                role: 'User',
                status: 'Active',
                joinedDate: '2024-03-20'
            },
            {
                id: 4,
                name: 'David Martinez',
                email: 'david.m@company.com',
                role: 'User',
                status: 'Inactive',
                joinedDate: '2024-04-05'
            },
            {
                id: 5,
                name: 'Jessica Wilson',
                email: 'jessica.w@company.com',
                role: 'Manager',
                status: 'Active',
                joinedDate: '2024-05-12'
            }
        ];
    }
}

function renderUsers(filteredUsers = null) {
    const usersToRender = filteredUsers !== null ? filteredUsers : users;
    const tbody = document.getElementById('usersTableBody');
    const emptyState = document.getElementById('emptyState');
    const tableContainer = document.getElementById('tableContainer');

    if (usersToRender.length === 0) {
        emptyState.classList.remove('d-none');
        tableContainer.classList.add('d-none');
    } else {
        emptyState.classList.add('d-none');
        tableContainer.classList.remove('d-none');

        tbody.innerHTML = usersToRender.map(user => `
            <tr>
                <td>
                    <div class="user-info">
                        <div class="user-avatar">${getInitials(user.name)}</div>
                        <div class="user-details">
                            <div class="user-name">${user.name}</div>
                            <div class="user-email">${user.email}</div>
                        </div>
                    </div>
                </td>
                <td>
                    <span class="role-badge role-${user.role.toLowerCase()}">${user.role}</span>
                </td>
                <td>
                    <span class="status-badge status-${user.status.toLowerCase()}">${user.status}</span>
                </td>
                <td>${formatDate(user.joinedDate)}</td>
                <td style="text-align: right;">
                    <button class="action-btn edit" onclick="editUser(${user.id})" title="Edit">
                        <i class="bi bi-pencil-fill"></i>
                    </button>
                    <button class="action-btn delete" onclick="deleteUser(${user.id})" title="Delete">
                        <i class="bi bi-trash-fill"></i>
                    </button>
                </td>
            </tr>
        `).join('');
    }

    updateStats();
}

function getInitials(name) {
    return name.split(' ').map(n => n[0]).join('').toUpperCase().substring(0, 2);
}

function formatDate(dateString) {
    const options = { year: 'numeric', month: 'short', day: 'numeric' };
    return new Date(dateString).toLocaleDateString('en-US', options);
}

function updateStats() {
    const total = users.length;
    const active = users.filter(u => u.status === 'Active').length;
    const inactive = users.filter(u => u.status === 'Inactive').length;

    document.getElementById('totalUsers').textContent = total;
    document.getElementById('activeUsers').textContent = active;
    document.getElementById('inactiveUsers').textContent = inactive;
}

function filterUsers() {
    const searchTerm = document.getElementById('searchInput').value.toLowerCase();
    const statusFilter = document.getElementById('statusFilter').value;
    const roleFilter = document.getElementById('roleFilter').value;

    const filtered = users.filter(user => {
        const matchesSearch = user.name.toLowerCase().includes(searchTerm) || 
                             user.email.toLowerCase().includes(searchTerm);
        const matchesStatus = !statusFilter || user.status === statusFilter;
        const matchesRole = !roleFilter || user.role === roleFilter;

        return matchesSearch && matchesStatus && matchesRole;
    });

    renderUsers(filtered);
}

function openAddModal() {
    currentEditId = null;
    document.getElementById('userModalLabel').textContent = 'Add New User';
    document.getElementById('userForm').reset();
    document.getElementById('userId').value = '';
}

function editUser(id) {
    const user = users.find(u => u.id === id);
    if (!user) return;

    currentEditId = id;
    document.getElementById('userModalLabel').textContent = 'Edit User';
    document.getElementById('userId').value = user.id;
    document.getElementById('userName').value = user.name;
    document.getElementById('userEmail').value = user.email;
    document.getElementById('userRole').value = user.role;
    document.getElementById('userStatus').value = user.status;

    const modal = new bootstrap.Modal(document.getElementById('userModal'));
    modal.show();
}

function saveUser() {
    const form = document.getElementById('userForm');
    if (!form.checkValidity()) {
        form.reportValidity();
        return;
    }

    const name = document.getElementById('userName').value.trim();
    const email = document.getElementById('userEmail').value.trim();
    const role = document.getElementById('userRole').value;
    const status = document.getElementById('userStatus').value;

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
        showError('Please enter a valid email address');
        return;
    }

    if (currentEditId) {
        const index = users.findIndex(u => u.id === currentEditId);
        if (index !== -1) {
            users[index] = {
                ...users[index],
                name,
                email,
                role,
                status
            };
        }
    } else {
        const newUser = {
            id: Date.now(),
            name,
            email,
            role,
            status,
            joinedDate: new Date().toISOString().split('T')[0]
        };
        users.push(newUser);
    }

    renderUsers();
    const modal = bootstrap.Modal.getInstance(document.getElementById('userModal'));
    modal.hide();
    form.reset();
}

function deleteUser(id) {
    document.getElementById('deleteUserId').value = id;
    const modal = new bootstrap.Modal(document.getElementById('deleteModal'));
    modal.show();
}

function confirmDelete() {
    const id = parseInt(document.getElementById('deleteUserId').value);
    users = users.filter(u => u.id !== id);
    renderUsers();

    const modal = bootstrap.Modal.getInstance(document.getElementById('deleteModal'));
    modal.hide();
}

function showError(message) {
    const errorDiv = document.getElementById('errorAlert');
    const errorText = document.getElementById('errorText');
    errorText.textContent = message;
    errorDiv.classList.remove('d-none');

    setTimeout(() => {
        errorDiv.classList.add('d-none');
    }, 5000);
}
