<template>
  <div class="layout">
    <aside class="sidebar">
      <div class="sidebar-header">
        <span class="logo">AutoERP</span>
      </div>
      <nav class="sidebar-nav">
        <router-link to="/" class="nav-item" exact-active-class="active">
          <span class="nav-icon">&#9632;</span> Dashboard
        </router-link>
        <router-link to="/car-types" class="nav-item" active-class="active">
          <span class="nav-icon">&#9632;</span> Car Types
        </router-link>
        <router-link to="/products" class="nav-item" active-class="active">
          <span class="nav-icon">&#9632;</span> Products
        </router-link>
        <router-link to="/product-types" class="nav-item" active-class="active">
          <span class="nav-icon">&#9632;</span> Product Types
        </router-link>
        <router-link to="/reason-types" class="nav-item" active-class="active">
          <span class="nav-icon">&#9632;</span> Reason Types
        </router-link>
        <router-link to="/users" class="nav-item" active-class="active">
          <span class="nav-icon">&#9632;</span> Users
        </router-link>
        <router-link to="/inventory-logs" class="nav-item" active-class="active">
          <span class="nav-icon">&#9632;</span> Inventory Logs
        </router-link>
      </nav>
      <div class="sidebar-footer">
        <span class="username">{{ authStore.username }}</span>
        <button class="logout-btn" @click="authStore.logout()">Logout</button>
      </div>
    </aside>
    <main class="main-content">
      <router-view />
    </main>
  </div>
</template>

<script setup>
import { useAuthStore } from '../stores/auth'

const authStore = useAuthStore()
</script>

<style scoped>
.layout {
  display: flex;
  min-height: 100vh;
}

.sidebar {
  width: 240px;
  min-width: 240px;
  background: #1e293b;
  color: #fff;
  display: flex;
  flex-direction: column;
}

.sidebar-header {
  padding: 24px 20px 20px;
  border-bottom: 1px solid #334155;
}

.logo {
  font-size: 20px;
  font-weight: 700;
  color: #60a5fa;
  letter-spacing: 1px;
}

.sidebar-nav {
  flex: 1;
  padding: 16px 0;
  display: flex;
  flex-direction: column;
  gap: 2px;
}

.nav-item {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 10px 20px;
  color: #94a3b8;
  font-size: 14px;
  transition: background 0.15s, color 0.15s;
  border-left: 3px solid transparent;
}

.nav-item:hover {
  background: #334155;
  color: #e2e8f0;
}

.nav-item.active {
  background: #334155;
  color: #60a5fa;
  border-left-color: #60a5fa;
}

.nav-icon {
  font-size: 8px;
  opacity: 0.6;
}

.sidebar-footer {
  padding: 16px 20px;
  border-top: 1px solid #334155;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
}

.username {
  font-size: 13px;
  color: #94a3b8;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.logout-btn {
  background: #ef4444;
  color: #fff;
  border: none;
  border-radius: 6px;
  padding: 6px 12px;
  font-size: 13px;
  cursor: pointer;
  transition: background 0.15s;
  white-space: nowrap;
}

.logout-btn:hover {
  background: #dc2626;
}

.main-content {
  flex: 1;
  overflow: auto;
  padding: 32px;
}
</style>
