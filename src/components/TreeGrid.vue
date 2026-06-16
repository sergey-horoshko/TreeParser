<script setup lang="ts">
import { computed } from 'vue'
import { AgGridVue } from 'ag-grid-vue3'
import type {
  ColDef,
  GetDataPath,
  GridOptions,
  ModelUpdatedEvent,
  RowGroupOpenedEvent,
  ValueGetterParams,
} from 'ag-grid-community'
import { ModuleRegistry } from 'ag-grid-community'
import { AllEnterpriseModule } from 'ag-grid-enterprise'
import type { TreeItem, TreeItemId } from '../models'
import { TreeStore } from '../models'

ModuleRegistry.registerModules([AllEnterpriseModule])

type TreeGridRow = TreeItem & {
  category: 'Группа' | 'Элемент'
  path: string[]
}

const props = defineProps<{
  items: TreeItem[]
}>()

const store = computed(() => new TreeStore(props.items))

const rowData = computed<TreeGridRow[]>(() =>
  store.value.getAll().map((item) => ({
    ...item,
    category: store.value.getChildren(item.id).length > 0 ? 'Группа' : 'Элемент',
    path: buildPath(item.id),
  })),
)

const columnDefs: ColDef<TreeGridRow>[] = [
  {
    colId: 'rowNumber',
    headerName: '№ п/п',
    width: 92,
    cellClass: 'row-number-cell',
    valueGetter: ({ node }: ValueGetterParams<TreeGridRow>) =>
      typeof node?.rowIndex === 'number' ? node.rowIndex + 1 : '',
  },
  {
    field: 'category',
    headerName: 'Категория',
    width: 240,
    showRowGroup: true,
    cellRenderer: 'agGroupCellRenderer',
    cellRendererParams: {
      suppressCount: true,
    },
    cellClass: (params) => (params.value === 'Группа' ? 'group-cell' : ''),
  },
  {
    field: 'label',
    headerName: 'Наименование',
    minWidth: 260,
    flex: 1,
    cellClass: (params) => (params.data?.category === 'Группа' ? 'group-cell' : ''),
  },
]

const defaultColDef: ColDef<TreeGridRow> = {
  resizable: true,
  sortable: false,
  filter: false,
  floatingFilter: false,
  suppressHeaderMenuButton: true,
  suppressHeaderFilterButton: true,
}

const gridOptions: GridOptions<TreeGridRow> = {
  animateRows: true,
  groupDefaultExpanded: -1,
  suppressAggFuncInHeader: true,
  suppressMenuHide: true,
  treeDataDisplayType: 'custom',
  theme: 'legacy',
  getRowId: ({ data }) => String(data.id),
}

const getDataPath: GetDataPath<TreeGridRow> = (data) => data.path

function refreshRowNumbers(event: ModelUpdatedEvent<TreeGridRow> | RowGroupOpenedEvent<TreeGridRow>): void {
  event.api.refreshCells({
    columns: ['rowNumber'],
    force: true,
  })
}

function buildPath(id: TreeItemId): string[] {
  return store.value
    .getAllParents(id)
    .reverse()
    .map((item) => String(item.id))
}
</script>

<template>
  <AgGridVue
    class="tree-grid ag-theme-quartz"
    :row-data="rowData"
    :column-defs="columnDefs"
    :default-col-def="defaultColDef"
    :grid-options="gridOptions"
    :get-data-path="getDataPath"
    :tree-data="true"
    @model-updated="refreshRowNumbers"
    @row-group-opened="refreshRowNumbers"
  />
</template>
