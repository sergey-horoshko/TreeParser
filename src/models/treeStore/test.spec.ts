import { describe, expect, it } from 'vitest'
import { TreeStore, type TreeItem } from './index'

const createItems = (): TreeItem[] => [
  { id: 1, parent: null, label: 'Item 1' },
  { id: '91064cee', parent: 1, label: 'Item 2' },
  { id: 3, parent: 1, label: 'Item 3' },
  { id: 4, parent: '91064cee', label: 'Item 4' },
  { id: 5, parent: '91064cee', label: 'Item 5' },
  { id: 6, parent: '91064cee', label: 'Item 6' },
  { id: 7, parent: 4, label: 'Item 7' },
  { id: 8, parent: 4, label: 'Item 8' },
]

describe('TreeStore', () => {
  it('Возвращает все элементы и находит элемент по идентификатору', () => {
    const items = createItems()
    const store = new TreeStore(items)

    expect(store.getAll()).toBe(items)
    expect(store.getItem('91064cee')).toBe(items[1])
    expect(store.getItem('missing')).toBeUndefined()
  })

  it('Возвращает прямых потомков в исходном порядке', () => {
    const items = createItems()
    const store = new TreeStore(items)

    expect(store.getChildren(1)).toEqual([items[1], items[2]])
    expect(store.getChildren(8)).toEqual([])
  })

  it('Возвращает всех потомков в глубинном порядке', () => {
    const items = createItems()
    const store = new TreeStore(items)

    expect(store.getAllChildren('91064cee').map((item) => item.id)).toEqual([4, 7, 8, 5, 6])
  })

  it('Возвращает цепочку родителей от элемента к корню', () => {
    const store = new TreeStore(createItems())

    expect(store.getAllParents(7).map((item) => item.id)).toEqual([7, 4, '91064cee', 1])
  })

  it('Добавляет, обновляет и удаляет элементы, сохраняя индексы актуальными', () => {
    const items = createItems()
    const store = new TreeStore(items)
    const addedItem: TreeItem = { id: 'new', parent: 3, label: 'New item' }
    const updatedItem: TreeItem = { id: 'new', parent: 4, label: 'Moved item' }

    store.addItem(addedItem)

    expect(store.getItem('new')).toBe(addedItem)
    expect(store.getChildren(3)).toEqual([addedItem])

    store.updateItem(updatedItem)

    expect(store.getItem('new')).toBe(updatedItem)
    expect(store.getChildren(3)).toEqual([])
    expect(store.getChildren(4).map((item) => item.id)).toEqual([7, 8, 'new'])

    store.removeItem('91064cee')

    expect(store.getAll().map((item) => item.id)).toEqual([1, 3])
    expect(store.getItem('new')).toBeUndefined()
    expect(store.getChildren(1).map((item) => item.id)).toEqual([3])
  })
})
