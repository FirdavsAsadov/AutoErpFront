import { http } from './http'
import { unwrapList } from './resource'

const normalize = (log) => ({
  id: log.id,
  productId: log.productId,
  userId: log.userId,
  reasonTypeId: log.reasonTypeId,
  change: log.quantityChanged,
  date: log.createdOn,
})

const fetchLogs = async (path) => unwrapList((await http.get(path)).data).map(normalize)

export const inventoryLogsApi = {
  list: () => fetchLogs('/InventoryLogs'),
  byProduct: (id) => fetchLogs(`/InventoryLogs/by-product/${id}`),
  byUser: (id) => fetchLogs(`/InventoryLogs/by-user/${id}`),
}
