
"use client"

import {
  useCallback,
  useEffect,
  useMemo,
  useState,
} from "react"

import Link from "next/link"

import {
  ArrowLeft,
  RefreshCw,
  ClipboardList,
  Phone,
  Smartphone,
  Wrench,
  Search,
  ShoppingBag,
  CheckCircle2,
  Clock3,
  AlertCircle,
  X,
} from "lucide-react"

import { createClient } from "@/lib/supabase"

// ==========================================
// ТИПЫ ДАННЫХ
// ==========================================

type RequestType =
  | "dress"
  | "trade"
  | "buy"
  | "repair"

type RequestStatus =
  | "new"
  | "in_progress"
  | "offer_sent"
  | "completed"
  | "rejected"

type FilterType = "all" | RequestType
type StatusFilter = "all" | RequestStatus

interface ClientRequest {
  id: string

  request_type: RequestType
  device_brand: string | null

  full_name: string
  contact_phone: string
  telegram: string | null

  current_phone_model: string
  current_phone_condition: string | null
  wanted_phone_model: string | null

  accessory_type: string | null
  accessory_category: string | null

  repair_issue: string | null
  repair_description: string | null

  comment: string | null

  status: RequestStatus
  created_at: string
}

// ==========================================
// НАСТРОЙКИ
// ==========================================

const TYPE_LABELS: Record<RequestType, string> = {
  dress: "Підбір аксесуарів",
  trade: "Обмін телефону",
  buy: "Купівля аксесуарів",
  repair: "Ремонт телефону",
}

const TYPE_FILTERS: {
  value: FilterType
  label: string
}[] = [
  { value: "all", label: "Усі заявки" },
  { value: "trade", label: "Обмін" },
  { value: "repair", label: "Ремонт" },
  { value: "dress", label: "Підбір" },
  { value: "buy", label: "Покупка" },
]

const STATUSES: {
  value: RequestStatus
  label: string
}[] = [
  { value: "new", label: "Нова" },
  { value: "in_progress", label: "В обробці" },
  { value: "offer_sent", label: "Пропозицію надіслано" },
  { value: "completed", label: "Завершена" },
  { value: "rejected", label: "Відхилена" },
]

const STATUS_COLORS: Record<RequestStatus, string> = {
  new: "border-blue-500/20 bg-blue-500/10 text-blue-600",
  in_progress:
    "border-amber-500/20 bg-amber-500/10 text-amber-600",
  offer_sent:
    "border-violet-500/20 bg-violet-500/10 text-violet-600",
  completed:
    "border-emerald-500/20 bg-emerald-500/10 text-emerald-600",
  rejected:
    "border-red-500/20 bg-red-500/10 text-red-600",
}

// ==========================================
// ВСПОМОГАТЕЛЬНЫЕ ФУНКЦИИ
// ==========================================

function formatDate(value: string): string {
  const date = new Date(value)

  if (Number.isNaN(date.getTime())) {
    return "—"
  }

  return date.toLocaleString("uk-UA", {
    timeZone: "Europe/Kyiv",
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  })
}

function getStatusLabel(status: RequestStatus) {
  return (
    STATUSES.find((item) => item.value === status)?.label ??
    status
  )
}

function getTypeIcon(type: RequestType) {
  switch (type) {
    case "repair":
      return Wrench

    case "trade":
      return RefreshCw

    case "dress":
    case "buy":
      return ShoppingBag

    default:
      return ClipboardList
  }
}

function getTelegramUrl(value: string): string | null {
  const username = value.trim().replace(/^@/, "")

  if (!/^[a-zA-Z0-9_]{5,32}$/.test(username)) {
    return null
  }

  return `https://t.me/${username}`
}

// ==========================================
// КАРТОЧКА СТАТИСТИКИ
// ==========================================

function StatCard({
  title,
  value,
  icon: Icon,
}: {
  title: string
  value: number
  icon: typeof ClipboardList
}) {
  return (
    <div className="rounded-2xl border border-border bg-card p-6">
      <div className="flex items-center justify-between gap-4">
        <p className="text-sm text-muted-foreground">
          {title}
        </p>

        <Icon className="size-5 text-muted-foreground" />
      </div>

      <p className="mt-5 text-4xl font-bold tracking-tight text-foreground">
        {value}
      </p>
    </div>
  )
}

// ==========================================
// ДЕТАЛИ ЗАЯВКИ
// ==========================================

function RequestDetails({
  request,
}: {
  request: ClientRequest
}) {
  return (
    <div className="space-y-3 text-sm">

      {/* ОБМЕН */}

      {request.request_type === "trade" && (
        <>
          <div>
            <p className="text-xs text-muted-foreground">
              Стан пристрою
            </p>

            <p className="mt-1 font-medium">
              {request.current_phone_condition || "Не вказано"}
            </p>
          </div>

          <div>
            <p className="text-xs text-muted-foreground">
              Бажана модель
            </p>

            <p className="mt-1 font-medium">
              {request.wanted_phone_model || "Не вказано"}
            </p>
          </div>
        </>
      )}

      {/* РЕМОНТ */}

      {request.request_type === "repair" && (
        <>
          <div>
            <p className="flex items-center gap-2 text-xs text-muted-foreground">
              <Wrench className="size-3.5" />
              Тип несправності
            </p>

            <p className="mt-2 font-semibold text-foreground">
              {request.repair_issue || "Не вказано"}
            </p>
          </div>

          <div className="rounded-xl border border-border bg-secondary/40 p-3">
            <p className="text-xs font-medium text-muted-foreground">
              Опис проблеми від клієнта
            </p>

            <p className="mt-2 whitespace-pre-wrap break-words text-sm leading-relaxed text-foreground">
              {request.repair_description ||
                "Клієнт не додав опис проблеми."}
            </p>
          </div>
        </>
      )}

      {/* ПОДБОР АКСЕССУАРОВ */}

      {request.request_type === "dress" && (
        <div>
          <p className="text-xs text-muted-foreground">
            Тип аксесуара
          </p>

          <p className="mt-1 font-medium">
            {request.accessory_type || "Не вказано"}
          </p>
        </div>
      )}

      {/* ПОКУПКА АКСЕССУАРОВ */}

      {request.request_type === "buy" && (
        <div>
          <p className="text-xs text-muted-foreground">
            Категорія товарів
          </p>

          <p className="mt-1 font-medium">
            {request.accessory_category || "Не вказано"}
          </p>
        </div>
      )}

      {/* ДОПОЛНИТЕЛЬНЫЙ КОММЕНТАРИЙ */}

      {request.comment && (
        <div className="border-t border-border pt-3">
          <p className="text-xs text-muted-foreground">
            Додатковий коментар
          </p>

          <p className="mt-2 whitespace-pre-wrap break-words text-sm leading-relaxed text-foreground">
            {request.comment}
          </p>
        </div>
      )}
    </div>
  )
}

// ==========================================
// ГЛАВНАЯ СТРАНИЦА АДМИНКИ
// ==========================================

export default function TradeInAdminPage() {
  const [supabase] = useState(() => createClient())

  // Данные
  const [requests, setRequests] =
    useState<ClientRequest[]>([])

  // Фильтры
  const [typeFilter, setTypeFilter] =
    useState<FilterType>("all")

  const [statusFilter, setStatusFilter] =
    useState<StatusFilter>("all")

  const [search, setSearch] = useState("")

  // Авторизация
  const [access, setAccess] = useState<
    "checking" | "granted" | "denied"
  >("checking")

  // Состояния
  const [loading, setLoading] = useState(true)
  const [savingId, setSavingId] = useState<string | null>(null)
  const [error, setError] = useState("")

  // ======================================
  // ЗАГРУЗКА ЗАЯВОК
  // ======================================

  const loadRequests = useCallback(async () => {
    setLoading(true)
    setError("")

    try {
      const { data, error: dbError } = await supabase
        .from("trade_in_requests")
        .select(`
          id,
          request_type,
          device_brand,
          full_name,
          contact_phone,
          telegram,
          current_phone_model,
          current_phone_condition,
          wanted_phone_model,
          accessory_type,
          accessory_category,
          repair_issue,
          repair_description,
          comment,
          status,
          created_at
        `)
        .order("created_at", {
          ascending: false,
        })
        .limit(200)

      if (dbError) {
        throw dbError
      }

      setRequests((data ?? []) as ClientRequest[])
    } catch (err) {
      console.error(
        "Trade-in requests loading error:",
        err
      )

      setError(
        "Не вдалося завантажити заявки. " +
        "Перевірте підключення до Supabase та структуру таблиці."
      )
    } finally {
      setLoading(false)
    }
  }, [supabase])

  // ======================================
  // ПРОВЕРКА АВТОРИЗАЦИИ
  // ======================================

  useEffect(() => {
    let cancelled = false

    async function checkAccess() {
      try {
        const {
          data: { user },
          error: authError,
        } = await supabase.auth.getUser()

        if (cancelled) return

        if (authError || !user) {
          setAccess("denied")
          setLoading(false)
          return
        }

        const {
          data: allowed,
          error: roleError,
        } = await supabase.rpc(
          "can_view_trade_in_admin"
        )

        if (cancelled) return

        if (roleError) {
          console.error(
            "Trade-in role check error:",
            roleError
          )
        }

        if (roleError || allowed !== true) {
          setAccess("denied")
          setLoading(false)
          return
        }

        setAccess("granted")

        await loadRequests()
      } catch (err) {
        console.error(
          "Trade-in access error:",
          err
        )

        if (!cancelled) {
          setAccess("denied")
          setLoading(false)
        }
      }
    }

    void checkAccess()

    return () => {
      cancelled = true
    }
  }, [supabase, loadRequests])

  // ======================================
  // ОБНОВЛЕНИЕ СТАТУСА
  // ======================================

  async function updateStatus(
    id: string,
    newStatus: RequestStatus
  ) {
    if (savingId !== null) return

    const current = requests.find(
      (item) => item.id === id
    )

    if (!current || current.status === newStatus) {
      return
    }

    setSavingId(id)
    setError("")

    try {
      const { data, error: dbError } = await supabase
        .from("trade_in_requests")
        .update({
          status: newStatus,
        })
        .eq("id", id)
        .select("id, status")
        .maybeSingle()

      if (dbError) {
        throw dbError
      }

      if (!data) {
        throw new Error(
          "Заявку не знайдено або відсутній доступ."
        )
      }

      setRequests((prev) =>
        prev.map((request) =>
          request.id === id
            ? {
                ...request,
                status: data.status as RequestStatus,
              }
            : request
        )
      )
    } catch (err) {
      console.error(
        "Trade-in status update error:",
        err
      )

      setError(
        "Не вдалося змінити статус заявки. " +
        "Спробуйте ще раз."
      )

      // Обновляем данные из базы при ошибке
      // чтобы не показывать несохранённый статус.
      await loadRequests()
    } finally {
      setSavingId(null)
    }
  }

  // ======================================
  // ФИЛЬТРАЦИЯ
  // ======================================

  const filteredRequests = useMemo(() => {
    const query = search.trim().toLowerCase()

    return requests.filter((request) => {
      if (
        typeFilter !== "all" &&
        request.request_type !== typeFilter
      ) {
        return false
      }

      if (
        statusFilter !== "all" &&
        request.status !== statusFilter
      ) {
        return false
      }

      if (!query) return true

      const searchable = [
        request.full_name,
        request.contact_phone,
        request.telegram,
        request.device_brand,
        request.current_phone_model,
        request.wanted_phone_model,
        request.current_phone_condition,
        request.accessory_type,
        request.accessory_category,
        request.repair_issue,
        request.repair_description,
        request.comment,
      ]
        .filter(Boolean)
        .join(" ")
        .toLowerCase()

      return searchable.includes(query)
    })
  }, [requests, typeFilter, statusFilter, search])

  // ======================================
  // СТАТИСТИКА
  // ======================================

  const totalCount = requests.length

  const newCount = requests.filter(
    (request) => request.status === "new"
  ).length

  const progressCount = requests.filter(
    (request) =>
      request.status === "in_progress" ||
      request.status === "offer_sent"
  ).length

  const completedCount = requests.filter(
    (request) => request.status === "completed"
  ).length

  const repairCount = requests.filter(
    (request) => request.request_type === "repair"
  ).length

  // ======================================
  // ПРОВЕРКА ДОСТУПА
  // ======================================

  if (access === "checking") {
    return (
      <main className="flex min-h-screen items-center justify-center bg-background text-foreground">
        <div className="flex items-center gap-3 text-sm text-muted-foreground">
          <RefreshCw className="size-5 animate-spin" />
          Перевірка доступу...
        </div>
      </main>
    )
  }

  if (access === "denied") {
    return (
      <main className="flex min-h-screen flex-col items-center justify-center gap-5 bg-background px-6 text-center text-foreground">
        <AlertCircle className="size-12 text-red-500" />

        <h1 className="text-2xl font-bold">
          Доступ заборонено
        </h1>

        <p className="max-w-md text-sm leading-relaxed text-muted-foreground">
          Для перегляду заявок потрібен обліковий
          запис адміністратора або власника магазину.
        </p>

        <Link
          href="/admin/dashboard"
          className="rounded-xl border border-border px-6 py-3 text-sm font-medium transition-colors hover:bg-secondary"
        >
          Повернутися до адмінки
        </Link>
      </main>
    )
  }

  // ======================================
  // ГЛАВНЫЙ ИНТЕРФЕЙС
  // ======================================

  return (
    <main className="min-h-screen bg-background text-foreground">
      <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:py-12">

        {/* ЗАГОЛОВОК */}

        <div className="mb-10 flex flex-wrap items-center justify-between gap-5">
          <div>
            <Link
              href="/admin/dashboard"
              className="inline-flex items-center gap-2 text-sm text-muted-foreground transition-colors hover:text-foreground"
            >
              <ArrowLeft className="size-4" />
              До адмінки
            </Link>

            <p className="mt-8 text-xs font-semibold uppercase tracking-[0.2em] text-muted-foreground">
              Revive Phone / Admin
            </p>

            <h1 className="mt-3 text-3xl font-bold tracking-tight sm:text-4xl">
              Заявки клієнтів
            </h1>

            <p className="mt-3 max-w-xl text-sm leading-relaxed text-muted-foreground">
              Керування заявками на обмін, ремонт
              телефонів, підбір і купівлю аксесуарів.
            </p>
          </div>

          <button
            type="button"
            disabled={loading || savingId !== null}
            onClick={() => void loadRequests()}
            className="inline-flex items-center gap-2 rounded-xl border border-border bg-card px-5 py-3 text-sm font-medium transition-colors hover:bg-secondary disabled:cursor-not-allowed disabled:opacity-50"
          >
            <RefreshCw
              className={`size-4 ${
                loading ? "animate-spin" : ""
              }`}
            />

            Оновити
          </button>
        </div>

        {/* СТАТИСТИКА */}

        <div className="mb-10 grid gap-4 sm:grid-cols-2 xl:grid-cols-5">
          <StatCard
            title="Усього заявок"
            value={totalCount}
            icon={ClipboardList}
          />

          <StatCard
            title="Нові"
            value={newCount}
            icon={AlertCircle}
          />

          <StatCard
            title="В обробці"
            value={progressCount}
            icon={Clock3}
          />

          <StatCard
            title="Завершені"
            value={completedCount}
            icon={CheckCircle2}
          />

          <StatCard
            title="Заявки на ремонт"
            value={repairCount}
            icon={Wrench}
          />
        </div>

        {/* ФИЛЬТРЫ */}

        <div className="mb-6 rounded-2xl border border-border bg-card p-5">
          <div className="flex flex-col gap-5">

            <div>
              <p className="mb-3 text-xs font-medium uppercase tracking-wider text-muted-foreground">
                Тип звернення
              </p>

              <div className="flex flex-wrap gap-2">
                {TYPE_FILTERS.map((item) => {
                  const active =
                    typeFilter === item.value

                  return (
                    <button
                      key={item.value}
                      type="button"
                      onClick={() =>
                        setTypeFilter(item.value)
                      }
                      className={
                        active
                          ? "rounded-full bg-foreground px-5 py-2.5 text-sm font-medium text-background"
                          : "rounded-full border border-border bg-transparent px-5 py-2.5 text-sm text-muted-foreground transition-colors hover:border-foreground/40 hover:text-foreground"
                      }
                    >
                      {item.label}
                    </button>
                  )
                })}
              </div>
            </div>

            <div className="grid gap-4 md:grid-cols-[1fr_220px]">

              {/* ПОИСК */}

              <div className="relative">
                <Search className="absolute top-1/2 left-4 size-4 -translate-y-1/2 text-muted-foreground" />

                <input
                  type="search"
                  value={search}
                  onChange={(e) =>
                    setSearch(e.target.value)
                  }
                  placeholder="Пошук за ім'ям, телефоном, моделлю або проблемою..."
                  className="h-12 w-full rounded-xl border border-border bg-background pr-4 pl-11 text-sm text-foreground outline-none transition-colors placeholder:text-muted-foreground focus:border-foreground/40"
                />
              </div>

              {/* ФИЛЬТР ПО СТАТУСУ */}

              <select
                aria-label="Фільтр за статусом"
                value={statusFilter}
                onChange={(e) =>
                  setStatusFilter(
                    e.target.value as StatusFilter
                  )
                }
                className="h-12 w-full rounded-xl border border-border bg-background px-4 text-sm text-foreground outline-none focus:border-foreground/40"
              >
                <option value="all">
                  Усі статуси
                </option>

                {STATUSES.map((status) => (
                  <option
                    key={status.value}
                    value={status.value}
                  >
                    {status.label}
                  </option>
                ))}
              </select>
            </div>

            {(search ||
              typeFilter !== "all" ||
              statusFilter !== "all") && (
              <button
                type="button"
                onClick={() => {
                  setSearch("")
                  setTypeFilter("all")
                  setStatusFilter("all")
                }}
                className="flex w-fit items-center gap-2 text-xs text-muted-foreground hover:text-foreground"
              >
                <X className="size-3.5" />
                Скинути фільтри
              </button>
            )}
          </div>
        </div>

        {/* ОШИБКИ */}

        {error && (
          <div
            role="alert"
            className="mb-6 flex items-start gap-3 rounded-xl border border-red-500/30 bg-red-500/10 p-4 text-sm text-red-600"
          >
            <AlertCircle className="mt-0.5 size-5 shrink-0" />
            <p>{error}</p>
          </div>
        )}

        {/* ТАБЛИЦА ЗАЯВОК */}

        <div className="overflow-hidden rounded-2xl border border-border bg-card">

          <div className="flex flex-wrap items-center justify-between gap-4 border-b border-border px-6 py-5">
            <div>
              <h2 className="text-lg font-semibold">
                Список заявок
              </h2>

              <p className="mt-1 text-xs text-muted-foreground">
                Усі типи звернень клієнтів
              </p>
            </div>

            <span className="text-xs text-muted-foreground">
              Знайдено: {filteredRequests.length}
            </span>
          </div>

          {loading ? (

            // ЗАГРУЗКА

            <div className="flex items-center justify-center gap-3 p-14 text-sm text-muted-foreground">
              <RefreshCw className="size-5 animate-spin" />
              Завантаження заявок...
            </div>

          ) : error && requests.length === 0 ? (

            // ОШИБКА ЗАГРУЗКИ

            <div className="p-12 text-center">
              <AlertCircle className="mx-auto size-10 text-red-500" />

              <h3 className="mt-5 font-semibold">
                Помилка завантаження
              </h3>

              <p className="mt-2 text-sm text-muted-foreground">
                Не вдалося отримати дані з бази.
              </p>
            </div>

          ) : filteredRequests.length === 0 ? (

            // НЕТ ЗАЯВОК

            <div className="p-12 text-center">
              <ClipboardList className="mx-auto size-10 text-muted-foreground" />

              <h3 className="mt-5 font-semibold">
                Заявок не знайдено
              </h3>

              <p className="mt-2 text-sm text-muted-foreground">
                Нові заявки з'являться тут.
                Спробуйте змінити фільтри або пошук.
              </p>
            </div>

          ) : (

            // ТАБЛИЦА

            <div className="overflow-x-auto">
              <table className="w-full min-w-[1100px] text-left text-sm">

                <thead className="border-b border-border bg-secondary/40 text-xs text-muted-foreground">
                  <tr>
                    <th className="px-5 py-4 font-medium">
                      Тип заявки
                    </th>

                    <th className="px-5 py-4 font-medium">
                      Клієнт
                    </th>

                    <th className="px-5 py-4 font-medium">
                      Пристрій
                    </th>

                    <th className="px-5 py-4 font-medium">
                      Деталі звернення
                    </th>

                    <th className="px-5 py-4 font-medium">
                      Дата
                    </th>

                    <th className="px-5 py-4 font-medium">
                      Статус
                    </th>
                  </tr>
                </thead>

                <tbody>
                  {filteredRequests.map((request) => {
                    const TypeIcon = getTypeIcon(
                      request.request_type
                    )

                    return (
                      <tr
                        key={request.id}
                        className="border-b border-border transition-colors last:border-b-0 hover:bg-secondary/20"
                      >

                        {/* ТИП ЗАЯВКИ */}

                        <td className="px-5 py-5 align-top">
                          <span className="inline-flex items-center gap-2 rounded-full border border-border bg-secondary px-3 py-2 text-xs font-medium">
                            <TypeIcon className="size-3.5 shrink-0" />

                            {TYPE_LABELS[
                              request.request_type
                            ] || "Інша заявка"}
                          </span>
                        </td>

                        {/* КЛИЕНТ */}

                        <td className="px-5 py-5 align-top">
                          <p className="font-semibold">
                            {request.full_name}
                          </p>

                          <a
                            href={`tel:${request.contact_phone}`}
                            className="mt-3 inline-flex items-center gap-2 text-xs text-muted-foreground transition-colors hover:text-foreground hover:underline"
                          >
                            <Phone className="size-3.5" />

                            {request.contact_phone}
                          </a>

                          {request.telegram && (
                            <div className="mt-2 text-xs">
                              {getTelegramUrl(
                                request.telegram
                              ) ? (
                                <a
                                  href={
                                    getTelegramUrl(
                                      request.telegram
                                    )!
                                  }
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="text-muted-foreground hover:text-foreground hover:underline"
                                >
                                  Telegram: {request.telegram}
                                </a>
                              ) : (
                                <span className="text-muted-foreground">
                                  Telegram: {request.telegram}
                                </span>
                              )}
                            </div>
                          )}
                        </td>

                        {/* УСТРОЙСТВО */}

                        <td className="px-5 py-5 align-top">
                          <div className="flex items-start gap-2">
                            <Smartphone className="mt-0.5 size-4 shrink-0 text-muted-foreground" />

                            <div>
                              <p className="font-medium">
                                {request.device_brand ||
                                  "Не вказано"}
                              </p>

                              <p className="mt-2 text-sm text-muted-foreground">
                                {request.current_phone_model}
                              </p>
                            </div>
                          </div>
                        </td>

                        {/* ДЕТАЛИ ЗАЯВКИ */}

                        <td className="max-w-[350px] px-5 py-5 align-top">
                          <RequestDetails
                            request={request}
                          />
                        </td>

                        {/* ДАТА */}

                        <td className="whitespace-nowrap px-5 py-5 align-top">
                          <p className="text-xs text-muted-foreground">
                            {formatDate(
                              request.created_at
                            )}
                          </p>
                        </td>

                        {/* СТАТУС */}

                        <td className="px-5 py-5 align-top">
                          <div className="flex flex-col gap-2">
                            <select
                              aria-label={`Статус заявки ${request.full_name}`}
                              value={request.status}
                              disabled={savingId !== null}
                              onChange={(e) =>
                                void updateStatus(
                                  request.id,
                                  e.target
                                    .value as RequestStatus
                                )
                              }
                              className={`min-w-[190px] rounded-xl border px-3 py-2.5 text-xs font-semibold outline-none transition-colors focus:ring-2 focus:ring-foreground/10 disabled:cursor-not-allowed disabled:opacity-50 ${
                                STATUS_COLORS[
                                  request.status
                                ] ||
                                "border-border bg-background text-foreground"
                              }`}
                            >
                              {STATUSES.map((status) => (
                                <option
                                  key={status.value}
                                  value={status.value}
                                >
                                  {status.label}
                                </option>
                              ))}
                            </select>

                            <span
                              className="text-xs text-muted-foreground"
                              aria-live="polite"
                            >
                              {savingId === request.id
                                ? "Зберігаємо..."
                                : getStatusLabel(
                                    request.status
                                  )}
                            </span>
                          </div>
                        </td>
                      </tr>
                    )
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>

        <p className="mt-5 text-xs text-muted-foreground">
          Показано до 200 останніх заявок.
          Статуси зберігаються в Supabase.
          Для перегляду давніших записів надалі
          можна додати пагінацію.
        </p>
      </div>
    </main>
  )
}
