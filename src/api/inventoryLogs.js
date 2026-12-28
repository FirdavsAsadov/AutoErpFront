import { http } from './http'
import { unwrapList } from './resource'

// The log DTO is not documented, so accept both flat and nested shapes here, in one place.
function normalize(log) {
  return {
    id: log.id,
    productId: log.productId ?? log.product?.id,
    productName: log.productName ?? log.product?.name,
    userId: log.userId ?? log.user?.id,
    userName: log.userName ?? log.username ?? log.user?.username,
    reasonTypeId: log.reasonTypeId ?? log.reasonType?.id,
    reason: log.reasonTypeName ?? log.reasonName ?? log.reasonType?.name ?? log.reason,
    change: Number(log.quantityChange ?? log.changeQuantity ?? log.changeAmount ?? log.quantity ?? 0),
    date: log.createdAt ?? log.createdDate ?? log.date ?? log.timestamp,
  }
}

const fetchLogs = async (path) => unwrapList((await http.get(path)).data).map(normalize)

export const inventoryLogsApi = {
  list: () => fetchLogs('/InventoryLogs'),
  byProduct: (id) => fetchLogs(`/InventoryLogs/by-product/${id}`),
  byUser: (id) => fetchLogs(`/InventoryLogs/by-user/${id}`),
}
