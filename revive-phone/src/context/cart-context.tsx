"use client"

import {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react"

export type CartItem = {
  id: string
  variantId: string

  title: string
  price: number
  image: string

  colorKey: string
  colorName: string
  colorHex: string

  size: string
  qty: number
}

type CartContextType = {
  items: CartItem[]

  addItem: (item: CartItem) => void

  updateQty: (
    productId: string,
    variantId: string,
    delta: number
  ) => void

  removeItem: (
    productId: string,
    variantId: string
  ) => void

  clearCart: () => void

  cartCount: number
  cartTotal: number

  hydrated: boolean
}

const CartContext =
  createContext<CartContextType | null>(null)

const STORAGE_KEY = "carisma-cart-v1"

export function CartProvider({
  children,
}: {
  children: ReactNode
}) {
  const [items, setItems] =
    useState<CartItem[]>([])

  const [hydrated, setHydrated] =
    useState(false)

  // Загружаем корзину один раз
  useEffect(() => {
    try {
      const saved =
        localStorage.getItem(STORAGE_KEY)

      if (saved) {
        const parsed =
          JSON.parse(saved)

        if (Array.isArray(parsed)) {
          setItems(parsed)
        }
      }
    } catch (error) {
      console.error(
        "Помилка завантаження кошика:",
        error
      )

      localStorage.removeItem(
        STORAGE_KEY
      )
    } finally {
      setHydrated(true)
    }
  }, [])

  // Сохраняем каждое изменение
  useEffect(() => {
    if (!hydrated) return

    localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify(items)
    )
  }, [items, hydrated])

  // Синхронизация между вкладками
  useEffect(() => {
    function handleStorage(
      event: StorageEvent
    ) {
      if (
        event.key !== STORAGE_KEY
      ) {
        return
      }

      if (!event.newValue) {
        setItems([])
        return
      }

      try {
        const parsed =
          JSON.parse(
            event.newValue
          )

        if (Array.isArray(parsed)) {
          setItems(parsed)
        }
      } catch {
        setItems([])
      }
    }

    window.addEventListener(
      "storage",
      handleStorage
    )

    return () => {
      window.removeEventListener(
        "storage",
        handleStorage
      )
    }
  }, [])

  function addItem(
    newItem: CartItem
  ) {
    setItems((prev) => {
      const existing =
        prev.find(
          (item) =>
            item.id ===
              newItem.id &&
            item.variantId ===
              newItem.variantId
        )

      if (existing) {
        return prev.map(
          (item) =>
            item.id ===
                newItem.id &&
            item.variantId ===
                newItem.variantId
              ? {
                  ...item,
                  qty:
                    item.qty + 1,
                }
              : item
        )
      }

      return [
        ...prev,
        {
          ...newItem,
          qty: 1,
        },
      ]
    })
  }

  function updateQty(
    productId: string,
    variantId: string,
    delta: number
  ) {
    setItems((prev) =>
      prev.map((item) => {
        if (
          item.id !==
            productId ||
          item.variantId !==
            variantId
        ) {
          return item
        }

        return {
          ...item,
          qty: Math.max(
            1,
            item.qty + delta
          ),
        }
      })
    )
  }

  function removeItem(
    productId: string,
    variantId: string
  ) {
    setItems((prev) =>
      prev.filter(
        (item) =>
          !(
            item.id ===
              productId &&
            item.variantId ===
              variantId
          )
      )
    )
  }

  function clearCart() {
    setItems([])

    localStorage.removeItem(
      STORAGE_KEY
    )
  }

  const cartCount = useMemo(
    () =>
      items.reduce(
        (total, item) =>
          total + item.qty,
        0
      ),
    [items]
  )

  const cartTotal = useMemo(
    () =>
      items.reduce(
        (total, item) =>
          total +
          item.price *
            item.qty,
        0
      ),
    [items]
  )

  return (
    <CartContext.Provider
      value={{
        items,
        addItem,
        updateQty,
        removeItem,
        clearCart,
        cartCount,
        cartTotal,
        hydrated,
      }}
    >
      {children}
    </CartContext.Provider>
  )
}

export function useCart() {
  const context =
    useContext(CartContext)

  if (!context) {
    throw new Error(
      "useCart must be used within CartProvider"
    )
  }

  return context
}