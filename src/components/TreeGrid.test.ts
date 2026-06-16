import { mount } from '@vue/test-utils'
import { describe, expect, it, vi } from 'vitest'
import { defineComponent, h } from 'vue'
import TreeGrid from './TreeGrid.vue'
import type { TreeItem } from '../models'

vi.mock('ag-grid-community', async (importOriginal) => {
  const actual = await importOriginal<typeof import('ag-grid-community')>()

  return {
    ...actual,
    ModuleRegistry: {
      registerModules: vi.fn(),
    },
  }
})

vi.mock('ag-grid-enterprise', () => ({
  AllEnterpriseModule: {},
}))

const agGridStub = defineComponent({
  name: 'AgGridVue',
  props: [
    'rowData',
    'columnDefs',
    'autoGroupColumnDef',
    'defaultColDef',
    'gridOptions',
    'getDataPath',
    'treeData',
  ],
  setup(props) {
    return () =>
      h('div', {
        class: 'ag-grid-stub',
        'data-row-count': Array.isArray(props.rowData) ? props.rowData.length : 0,
      })
  },
})

const items: TreeItem[] = [
  { id: 1, parent: null, label: 'Item 1' },
  { id: '91064cee', parent: 1, label: 'Item 2' },
  { id: 3, parent: 1, label: 'Item 3' },
]

describe('TreeGrid', () => {
  it('passes tree rows and categories to AgGridVue', () => {
    const wrapper = mount(TreeGrid, {
      props: { items },
      global: {
        stubs: {
          AgGridVue: agGridStub,
        },
      },
    })

    const grid = wrapper.findComponent(agGridStub)
    const rows = grid.props('rowData')

    expect(rows).toHaveLength(3)
    expect(rows[0]).toMatchObject({ id: 1, category: 'Группа', path: ['1'] })
    expect(rows[1]).toMatchObject({
      id: '91064cee',
      category: 'Элемент',
      path: ['1', '91064cee'],
    })
    const columns = grid.props('columnDefs') as Array<{
      colId?: string
      field?: string
      flex?: number
      headerName?: string
      width?: number
      showRowGroup?: boolean
      cellRenderer?: string
    }>

    expect(columns).toHaveLength(3)
    expect(
      columns.map((column) => column.headerName),
    ).toEqual([
      '№ п/п',
      'Категория',
      'Наименование',
    ])
    expect(columns[0]).toMatchObject({
      colId: 'rowNumber',
      width: 92,
    })
    expect(columns[1]).toMatchObject({
      field: 'category',
      width: 240,
      showRowGroup: true,
      cellRenderer: 'agGroupCellRenderer',
    })
    expect(columns[2]).toMatchObject({
      field: 'label',
      flex: 1,
    })
    expect(grid.props('treeData')).toBe(true)
    expect(grid.props('autoGroupColumnDef')).toBeUndefined()
    expect(grid.props('gridOptions')).toMatchObject({
      treeDataDisplayType: 'custom',
    })
  })
})
