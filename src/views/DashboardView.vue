<template>
  <div>
    <h2 class="page-title">Dashboard</h2>
    <p class="welcome">Welcome back, <strong>{{ authStore.username }}</strong>.</p>

    <div class="cards">
      <router-link to="/car-types" class="card">
        <div class="card-label">Car Types</div>
        <div class="card-desc">Manage vehicle categories</div>
      </router-link>
      <router-link to="/products" class="card">
        <div class="card-label">Products</div>
        <div class="card-desc">Manage product inventory</div>
      </router-link>
      <router-link to="/product-types" class="card">
        <div class="card-label">Product Types</div>
        <div class="card-desc">Manage product categories</div>
      </router-link>
      <router-link to="/reason-types" class="card">
        <div class="card-label">Reason Types</div>
        <div class="card-desc">Manage reason categories</div>
      </router-link>
      <router-link to="/users" class="card">
        <div class="card-label">Users</div>
        <div class="card-desc">Manage system users</div>
      </router-link>
      <router-link to="/inventory-logs" class="card">
        <div class="card-label">Inventory Logs</div>
        <div class="card-desc">View inventory activity</div>
      </router-link>
    </div>
  </div>
</template>

<script setup>
import { useAuthStore } from '../stores/auth'

const authStore = useAuthStore()
</script>

<style scoped>
.page-title {
  font-size: 24px;
  font-weight: 700;
  color: #1e293b;
  margin-bottom: 6px;
}

.welcome {
  color: #64748b;
  margin-bottom: 28px;
  font-size: 14px;
}

.cards {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(200px, 1fr));
  gap: 16px;
}

.card {
  background: #fff;
  border-radius: 10px;
  padding: 24px 20px;
  box-shadow: 0 1px 6px rgba(0, 0, 0, 0.06);
  border: 1px solid #e2e8f0;
  transition: box-shadow 0.15s, transform 0.15s;
  cursor: pointer;
}

.card:hover {
  box-shadow: 0 4px 16px rgba(0, 0, 0, 0.1);
  transform: translateY(-2px);
}

.card-label {
  font-size: 16px;
  font-weight: 600;
  color: #1e293b;
  margin-bottom: 6px;
}

.card-desc {
  font-size: 13px;
  color: #64748b;
}
</style>
