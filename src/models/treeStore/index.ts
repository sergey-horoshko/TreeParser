import type { TreeItem, TreeItemId } from './types'

export type { TreeItem, TreeItemId } from './types'

export class TreeStore<TItem extends TreeItem = TreeItem> {
  private readonly items: TItem[]
  private readonly itemById = new Map<TreeItemId, TItem>()
  private readonly itemIndexById = new Map<TreeItemId, number>()
  private readonly childrenByParent = new Map<TreeItemId | null, TItem[]>()

  constructor(items: TItem[]) {
    this.items = items

    for (let index = 0; index < items.length; index += 1) {
      const item = items[index]
      this.itemById.set(item.id, item)
      this.itemIndexById.set(item.id, index)
      this.appendChildIndex(item)
    }
  }

  getAll(): TItem[] {
    return this.items
  }

  getItem(id: TreeItemId): TItem | undefined {
    return this.itemById.get(id)
  }

  getChildren(id: TreeItemId): TItem[] {
    return this.childrenByParent.get(id) ?? []
  }

  getAllChildren(id: TreeItemId): TItem[] {
    const result: TItem[] = []
    const stack: TItem[] = []
    const firstLevelChildren = this.childrenByParent.get(id)

    if (firstLevelChildren) {
      for (let index = firstLevelChildren.length - 1; index >= 0; index -= 1) {
        stack.push(firstLevelChildren[index])
      }
    }

    while (stack.length > 0) {
      const item = stack.pop() as TItem
      result.push(item)

      const children = this.childrenByParent.get(item.id)

      if (children) {
        for (let index = children.length - 1; index >= 0; index -= 1) {
          stack.push(children[index])
        }
      }
    }

    return result
  }

  getAllParents(id: TreeItemId): TItem[] {
    const result: TItem[] = []
    let item = this.itemById.get(id)

    while (item) {
      result.push(item)

      if (item.parent === null) {
        break
      }

      item = this.itemById.get(item.parent)
    }

    return result
  }

  addItem(item: TItem): void {
    if (this.itemById.has(item.id)) {
      throw new Error(`Item with id "${String(item.id)}" already exists`)
    }

    this.items.push(item)
    this.itemById.set(item.id, item)
    this.itemIndexById.set(item.id, this.items.length - 1)
    this.appendChildIndex(item)
  }

  removeItem(id: TreeItemId): void {
    const item = this.itemById.get(id)

    if (!item) {
      return
    }

    const idsToRemove = new Set<TreeItemId>([id])
    const stack = [id]

    while (stack.length > 0) {
      const currentId = stack.pop() as TreeItemId
      const children = this.childrenByParent.get(currentId)

      if (!children) {
        continue
      }

      for (const child of children) {
        idsToRemove.add(child.id)
        stack.push(child.id)
      }
    }

    this.removeChildIndex(item.parent, id)

    for (const idToRemove of idsToRemove) {
      this.itemById.delete(idToRemove)
      this.itemIndexById.delete(idToRemove)
      this.childrenByParent.delete(idToRemove)
    }

    let writeIndex = 0

    for (let readIndex = 0; readIndex < this.items.length; readIndex += 1) {
      const currentItem = this.items[readIndex]

      if (!idsToRemove.has(currentItem.id)) {
        this.items[writeIndex] = currentItem
        this.itemIndexById.set(currentItem.id, writeIndex)
        writeIndex += 1
      }
    }

    this.items.length = writeIndex
  }

  updateItem(updatedItem: TItem): void {
    const currentItem = this.itemById.get(updatedItem.id)

    if (!currentItem) {
      return
    }

    const itemIndex = this.itemIndexById.get(updatedItem.id)

    if (currentItem.parent !== updatedItem.parent) {
      this.removeChildIndex(currentItem.parent, currentItem.id)
      this.appendChildIndex(updatedItem)
    } else {
      this.replaceChildIndexItem(updatedItem.parent, currentItem, updatedItem)
    }

    if (itemIndex !== undefined) {
      this.items[itemIndex] = updatedItem
    }

    this.itemById.set(updatedItem.id, updatedItem)
  }

  private appendChildIndex(item: TItem): void {
    let children = this.childrenByParent.get(item.parent)

    if (!children) {
      children = []
      this.childrenByParent.set(item.parent, children)
    }

    children.push(item)
  }

  private removeChildIndex(parentId: TreeItemId | null, id: TreeItemId): void {
    const children = this.childrenByParent.get(parentId)

    if (!children) {
      return
    }

    const childIndex = children.findIndex((child) => child.id === id)

    if (childIndex !== -1) {
      children.splice(childIndex, 1)
    }

    if (children.length === 0) {
      this.childrenByParent.delete(parentId)
    }
  }

  private replaceChildIndexItem(
    parentId: TreeItemId | null,
    currentItem: TItem,
    updatedItem: TItem,
  ): void {
    const children = this.childrenByParent.get(parentId)

    if (!children) {
      return
    }

    const childIndex = children.indexOf(currentItem)

    if (childIndex !== -1) {
      children[childIndex] = updatedItem
    }
  }
}
