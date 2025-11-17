import type { Ref } from 'vue'
import { formatDate, getRoleLabel } from '../tools/utils'
import { useLoadData } from './useLoadData'
import { useTableData } from './useTableData'

const { users } = useLoadData()
const { sortedUsers } = useTableData(users)

export function useExportCsv(selectedUsers: Ref<number[]>) {
  const exportToCSV = (): void => {
    const usersToExport =
      selectedUsers.value.length > 0
        ? users.value.filter((u) => selectedUsers.value.includes(u.id))
        : sortedUsers.value

    const headers = ['ID', 'Имя', 'Email', 'Роль', 'Статус', 'Дата регистрации']
    const rows = usersToExport.map((user) => [
      user.id,
      user.name,
      user.email,
      getRoleLabel(user.role),
      user.status === 'active' ? 'Активен' : 'Неактивен',
      formatDate(user.registrationDate),
    ])

    let csv = headers.join(',') + '\n'
    rows.forEach((row) => {
      csv += row.map((cell) => `"${cell}"`).join(',') + '\n'
    })

    const blob = new Blob(['\ufeff' + csv], { type: 'text/csv;charset=utf-8;' })
    const link = document.createElement('a')
    link.href = URL.createObjectURL(blob)
    link.download = `users_export_${new Date().getTime()}.csv`
    link.click()
  }
  return { exportToCSV }
}
