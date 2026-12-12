
"use client"

import { useState } from "react"
import type { FormEvent, ReactNode } from "react"

import {
  ArrowRight,
  BadgeCheck,
  RefreshCw,
  ShieldCheck,
  Smartphone,
  ShoppingBag,
  Wrench,
  Loader2,
  AlertCircle,
  type LucideIcon,
} from "lucide-react"

import { Button } from "@/components/ui/button"
import { createClient } from "@/lib/supabase"

type Plan = "dress" | "trade" | "buy" | "repair"

const PLANS: {
  id: Plan
  label: string
  icon: LucideIcon
}[] = [
  {
    id: "dress",
    label: "Підібрати аксесуари",
    icon: Smartphone,
  },
  {
    id: "trade",
    label: "Обміняти на новий",
    icon: RefreshCw,
  },
  {
    id: "buy",
    label: "Купити аксесуари",
    icon: ShoppingBag,
  },
  {
    id: "repair",
    label: "Ремонт телефону",
    icon: Wrench,
  },
]

const BRANDS = [
  "Apple",
  "Samsung",
  "Google",
  "OnePlus",
  "Xiaomi",
  "Інше",
]

const CONDITIONS = [
  "Як новий",
  "Гарний",
  "Задовільний",
  "Несправний",
]

const ACCESSORY_TYPES = [
  "Чохол",
  "Захисне скло",
  "Зарядка",
  "Тримач",
]

const CATEGORIES = [
  "Чохли оверсайз",
  "Скло 9D",
  "Бездротові зарядки",
  "Магнітні тримачі",
]

const REPAIR_ISSUES = [
  "Екран / дисплей",
  "Акумулятор",
  "Проблема із заряджанням",
  "Камера",
  "Динамік / мікрофон",
  "Після потрапляння води",
  "Телефон не вмикається",
  "Інша несправність",
]

// =====================================
// ОБЩИЕ ЭЛЕМЕНТЫ
// =====================================

function FieldLabel({
  children,
}: {
  children: ReactNode
}) {
  return (
    <span className="mb-2.5 block text-sm font-medium text-foreground">
      {children}
    </span>
  )
}

function ChoiceGroup({
  label,
  options,
  value,
  onChange,
}: {
  label: string
  options: string[]
  value: string
  onChange: (value: string) => void
}) {
  return (
    <div>
      <FieldLabel>{label}</FieldLabel>

      <div className="flex flex-wrap gap-2.5">
        {options.map((option) => {
          const active = value === option

          return (
            <button
              key={option}
              type="button"
              aria-pressed={active}
              onClick={() => onChange(option)}
              className={
                active
                  ? "rounded-full bg-foreground px-5 py-2.5 text-sm font-medium text-background"
                  : "rounded-full border border-border bg-transparent px-5 py-2.5 text-sm font-medium text-muted-foreground transition-colors hover:border-foreground/40 hover:text-foreground"
              }
            >
              {option}
            </button>
          )
        })}
      </div>
    </div>
  )
}

function TextField({
  label,
  placeholder,
  value,
  onChange,
  type = "text",
  required = false,
  maxLength = 150,
  autoComplete,
}: {
  label: string
  placeholder: string
  value: string
  onChange: (value: string) => void
  type?: string
  required?: boolean
  maxLength?: number
  autoComplete?: string
}) {
  return (
    <label className="block">
      <FieldLabel>
        {label}
        {required ? " *" : ""}
      </FieldLabel>

      <input
        type={type}
        required={required}
        maxLength={maxLength}
        autoComplete={autoComplete}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        className="h-12 w-full rounded-full border border-border bg-secondary/60 px-5 text-sm text-foreground placeholder:text-muted-foreground/70 outline-none transition-colors focus:border-foreground/40"
      />
    </label>
  )
}

function PreviewRow({
  label,
  value,
}: {
  label: string
  value: string
}) {
  return (
    <div className="flex flex-col gap-1 border-b border-border py-3 last:border-b-0 sm:flex-row sm:justify-between sm:gap-6">
      <span className="text-sm text-muted-foreground">
        {label}
      </span>
      <span className="break-words text-sm font-medium text-foreground sm:max-w-[65%] sm:text-right">
        {value || "Не вказано"}
      </span>
    </div>
  )
}

function normalizePhone(value: string): string | null {
  const digits = value.replace(/\D/g, "")

  let normalized = ""

  if (digits.startsWith("380") && digits.length === 12) {
    normalized = `+${digits}`
  } else if (digits.startsWith("0") && digits.length === 10) {
    normalized = `+38${digits}`
  }

  return /^\+380\d{9}$/.test(normalized)
    ? normalized
    : null
}

// =====================================
// ОСНОВНОЙ КОМПОНЕНТ
// =====================================

export function UpgradeTool() {
  const [supabase] = useState(() => createClient())

  const [plan, setPlan] = useState<Plan>("trade")
  const [brand, setBrand] = useState("Apple")
  const [model, setModel] = useState("")
  const [condition, setCondition] = useState("Як новий")
  const [target, setTarget] = useState("")

  const [accessory, setAccessory] = useState("Чохол")
  const [category, setCategory] = useState("Чохли оверсайз")

  // Новые поля ремонта
  const [repairIssue, setRepairIssue] =
    useState(REPAIR_ISSUES[0])

  const [repairDescription, setRepairDescription] =
    useState("")

  // Контакты
  const [name, setName] = useState("")
  const [phone, setPhone] = useState("")
  const [telegram, setTelegram] = useState("")
  const [comment, setComment] = useState("")

  // Состояния формы
  const [isPreview, setIsPreview] = useState(false)
  const [isSubmitted, setIsSubmitted] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState("")

  function changePlan(newPlan: Plan) {
    setPlan(newPlan)
    setIsPreview(false)
    setError("")
  }

  function resetForm() {
    setPlan("trade")
    setBrand("Apple")
    setModel("")
    setCondition("Як новий")
    setTarget("")
    setAccessory("Чохол")
    setCategory("Чохли оверсайз")
    setRepairIssue(REPAIR_ISSUES[0])
    setRepairDescription("")
    setName("")
    setPhone("")
    setTelegram("")
    setComment("")
    setIsPreview(false)
    setIsSubmitted(false)
    setError("")
  }

  // =====================================
  // ПРОВЕРКА ДАННЫХ
  // =====================================

  function validateForm(): string | null {
    if (model.trim().length < 2) {
      return "Вкажіть модель вашого телефону."
    }

    if (plan === "trade" && target.trim().length < 2) {
      return "Вкажіть бажану модель для обміну."
    }

    if (
      plan === "repair" &&
      repairDescription.trim().length < 10
    ) {
      return (
        "Опишіть несправність детальніше — " +
        "щонайменше 10 символів."
      )
    }

    if (name.trim().length < 2) {
      return "Вкажіть ваше ім'я."
    }

    if (!normalizePhone(phone)) {
      return "Вкажіть коректний український номер телефону."
    }

    return null
  }

  // =====================================
  // СОХРАНЕНИЕ В SUPABASE
  // =====================================

  async function submitRequest() {
    if (loading || isSubmitted) return

    const validationError = validateForm()

    if (validationError) {
      setError(validationError)
      setIsPreview(false)
      return
    }

    setLoading(true)
    setError("")

    try {
      const payload = {
        request_type: plan,

        device_brand: brand,
        current_phone_model: model.trim(),

        current_phone_condition:
          plan === "trade" ? condition : null,

        wanted_phone_model:
          plan === "trade" ? target.trim() : null,

        accessory_type:
          plan === "dress" ? accessory : null,

        accessory_category:
          plan === "buy" ? category : null,

        repair_issue:
          plan === "repair" ? repairIssue : null,

        repair_description:
          plan === "repair"
            ? repairDescription.trim()
            : null,

        full_name: name.trim(),
        contact_phone: normalizePhone(phone)!,
        telegram: telegram.trim() || null,
        comment: comment.trim() || null,
      }

      const { error: dbError } = await supabase
        .from("trade_in_requests")
        .insert(payload)

      if (dbError) {
        throw dbError
      }

      setIsPreview(false)
      setIsSubmitted(true)
    } catch (err) {
      console.error("UpgradeTool submit error:", err)

      setError(
        "Не вдалося зберегти заявку. " +
        "Спробуйте ще раз."
      )
    } finally {
      setLoading(false)
    }
  }

  // =====================================
  // ПЕРВЫЙ ЭТАП ОТПРАВКИ
  // =====================================

  function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()

    if (loading || isSubmitted) return

    setError("")

    const validationError = validateForm()

    if (validationError) {
      setError(validationError)
      return
    }

    // Для ремонта сначала показываем заявку.
    if (plan === "repair") {
      setIsPreview(true)
      return
    }

    // Для остальных сценариев обычная отправка.
    void submitRequest()
  }

  // =====================================
  // JSX
  // =====================================

  return (
    <section
      id="tool"
      className="scroll-mt-24 border-b border-border bg-background"
    >
      <div className="mx-auto max-w-5xl px-4 py-16 sm:px-6 lg:py-24">
        <div className="overflow-hidden rounded-3xl border border-border bg-card">
          <div className="px-6 py-10 sm:px-12 sm:py-14">

            {/* ЭКРАН УСПЕХА */}

            {isSubmitted ? (
              <div className="animate-in fade-in flex flex-col items-center justify-center py-12 text-center duration-700">
                <div className="mb-6 flex size-16 items-center justify-center rounded-full bg-emerald-500/10 text-emerald-600">
                  <BadgeCheck className="size-8" />
                </div>

                <h2 className="text-3xl font-bold text-foreground">
                  Дякуємо!
                </h2>

                <p className="mt-4 max-w-sm text-center text-muted-foreground">
                  Вашу заявку успішно отримано.
                  Менеджер зв'яжеться з вами для
                  уточнення деталей.
                </p>

                <Button
                  type="button"
                  onClick={resetForm}
                  variant="outline"
                  className="mt-8 rounded-full px-8"
                >
                  Створити нову заявку
                </Button>
              </div>

            ) : isPreview && plan === "repair" ? (

              // =================================
              // ПРЕДПРОСМОТР ЗАЯВКИ НА РЕМОНТ
              // =================================

              <div className="mx-auto max-w-2xl">
                <div className="text-center">
                  <span className="inline-flex items-center gap-2 rounded-full border border-border bg-secondary px-4 py-1.5 text-xs font-medium text-muted-foreground">
                    <Wrench className="size-3.5" />
                    Заявка на ремонт
                  </span>

                  <h2 className="mt-5 text-3xl font-bold tracking-tight text-foreground">
                    Перевірте вашу заявку
                  </h2>

                  <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
                    Нижче показано всі дані, які
                    ми отримаємо після підтвердження.
                    Перевірте їх перед відправкою.
                  </p>
                </div>

                <div className="mt-8 rounded-2xl border border-border bg-secondary/40 p-5 sm:p-7">
                  <PreviewRow
                    label="Тип звернення"
                    value="Ремонт телефону"
                  />

                  <PreviewRow
                    label="Бренд"
                    value={brand}
                  />

                  <PreviewRow
                    label="Модель"
                    value={model.trim()}
                  />

                  <PreviewRow
                    label="Тип несправності"
                    value={repairIssue}
                  />

                  <div className="border-b border-border py-4">
                    <p className="text-sm text-muted-foreground">
                      Опис проблеми
                    </p>

                    <p className="mt-3 whitespace-pre-wrap break-words text-sm leading-relaxed text-foreground">
                      {repairDescription.trim()}
                    </p>
                  </div>

                  <PreviewRow
                    label="Ім'я"
                    value={name.trim()}
                  />

                  <PreviewRow
                    label="Номер телефону"
                    value={normalizePhone(phone) || phone}
                  />

                  <PreviewRow
                    label="Telegram"
                    value={telegram.trim()}
                  />

                  {comment.trim() && (
                    <div className="pt-4">
                      <p className="text-sm text-muted-foreground">
                        Додаткові побажання
                      </p>

                      <p className="mt-3 whitespace-pre-wrap break-words text-sm leading-relaxed text-foreground">
                        {comment.trim()}
                      </p>
                    </div>
                  )}
                </div>

                {error && (
                  <div
                    role="alert"
                    className="mt-6 flex gap-3 rounded-xl border border-red-500/30 bg-red-500/10 p-4 text-sm text-red-500"
                  >
                    <AlertCircle className="size-4 shrink-0" />
                    {error}
                  </div>
                )}

                <div className="mt-8 grid gap-3 sm:grid-cols-2">
                  <Button
                    type="button"
                    variant="outline"
                    disabled={loading}
                    onClick={() => {
                      setIsPreview(false)
                      setError("")
                    }}
                    className="h-13 rounded-full"
                  >
                    Редагувати заявку
                  </Button>

                  <Button
                    type="button"
                    disabled={loading}
                    onClick={() => void submitRequest()}
                    className="h-13 rounded-full"
                  >
                    {loading ? (
                      <>
                        <Loader2 className="size-4 animate-spin" />
                        Надсилаємо...
                      </>
                    ) : (
                      <>
                        Підтвердити та надіслати
                        <ArrowRight className="size-4" />
                      </>
                    )}
                  </Button>
                </div>

                <p className="mt-5 text-center text-xs text-muted-foreground">
                  Остаточну вартість ремонту повідомимо
                  після діагностики пристрою.
                </p>
              </div>

            ) : (

              // =================================
              // ОСНОВНАЯ ФОРМА
              // =================================

              <>
                <div className="mx-auto max-w-2xl text-center">
                  <span className="inline-flex items-center gap-2 rounded-full border border-border bg-secondary px-4 py-1.5 text-xs font-medium text-muted-foreground">
                    <ShieldCheck className="size-3.5" />
                    Безкоштовне звернення
                  </span>

                  <h2 className="mt-5 text-balance text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
                    Оцінка &amp; апгрейд за лічені секунди
                  </h2>

                  <p className="mt-3 text-pretty text-sm leading-relaxed text-muted-foreground sm:text-base">
                    Оберіть потрібну послугу, розкажіть
                    про ваш пристрій і залиште контакти.
                    Ми зв'яжемося з вами для уточнення деталей.
                  </p>
                </div>

                <form
                  onSubmit={handleSubmit}
                  className="mx-auto mt-10 flex max-w-2xl flex-col gap-7"
                >

                  {/* ВЫБОР УСЛУГИ */}

                  <div>
                    <FieldLabel>
                      Який у вас план?
                    </FieldLabel>

                    <div className="grid gap-2.5 sm:grid-cols-2">
                      {PLANS.map((item) => {
                        const active = plan === item.id
                        const Icon = item.icon

                        return (
                          <button
                            key={item.id}
                            type="button"
                            aria-pressed={active}
                            onClick={() => changePlan(item.id)}
                            className={
                              active
                                ? "flex items-center justify-center gap-2 rounded-2xl bg-foreground px-4 py-4 text-sm font-semibold text-background"
                                : "flex items-center justify-center gap-2 rounded-2xl border border-border bg-transparent px-4 py-4 text-sm font-semibold text-muted-foreground transition-colors hover:border-foreground/40 hover:text-foreground"
                            }
                          >
                            <Icon className="size-4 shrink-0" />
                            {item.label}
                          </button>
                        )
                      })}
                    </div>
                  </div>

                  {/* БРЕНД */}

                  <ChoiceGroup
                    label="Бренд пристрою"
                    options={BRANDS}
                    value={brand}
                    onChange={setBrand}
                  />

                  {/* ПОДБОР АКСЕССУАРОВ */}

                  {plan === "dress" && (
                    <>
                      <TextField
                        label="Модель пристрою"
                        placeholder="Напр. iPhone 15 Pro"
                        value={model}
                        onChange={setModel}
                        required
                      />

                      <ChoiceGroup
                        label="Тип аксесуарів"
                        options={ACCESSORY_TYPES}
                        value={accessory}
                        onChange={setAccessory}
                      />
                    </>
                  )}

                  {/* ОБМЕН ТЕЛЕФОНА */}

                  {plan === "trade" && (
                    <>
                      <TextField
                        label="Ваша поточна модель"
                        placeholder="Напр. iPhone 13 128GB"
                        value={model}
                        onChange={setModel}
                        required
                      />

                      <ChoiceGroup
                        label="Стан пристрою"
                        options={CONDITIONS}
                        value={condition}
                        onChange={setCondition}
                      />

                      <TextField
                        label="Бажана нова модель"
                        placeholder="Напр. iPhone 15 Pro"
                        value={target}
                        onChange={setTarget}
                        required
                      />
                    </>
                  )}

                  {/* ПОКУПКА АКСЕССУАРОВ */}

                  {plan === "buy" && (
                    <>
                      <TextField
                        label="Модель пристрою"
                        placeholder="Напр. Galaxy S24 Ultra"
                        value={model}
                        onChange={setModel}
                        required
                      />

                      <ChoiceGroup
                        label="Категорія аксесуарів"
                        options={CATEGORIES}
                        value={category}
                        onChange={setCategory}
                      />
                    </>
                  )}

                  {/* РЕМОНТ ТЕЛЕФОНА */}

                  {plan === "repair" && (
                    <>
                      <TextField
                        label="Модель телефону"
                        placeholder="Напр. iPhone 13 Pro 256GB"
                        value={model}
                        onChange={setModel}
                        required
                      />

                      <ChoiceGroup
                        label="Що потрібно відремонтувати?"
                        options={REPAIR_ISSUES}
                        value={repairIssue}
                        onChange={setRepairIssue}
                      />

                      <label className="block">
                        <FieldLabel>
                          Опишіть несправність *
                        </FieldLabel>

                        <textarea
                          required
                          minLength={10}
                          maxLength={2000}
                          rows={5}
                          value={repairDescription}
                          onChange={(e) =>
                            setRepairDescription(e.target.value)
                          }
                          placeholder="Наприклад: після падіння екран перестав реагувати на дотики, але телефон вмикається..."
                          className="w-full resize-none rounded-2xl border border-border bg-secondary/60 px-5 py-4 text-sm text-foreground placeholder:text-muted-foreground/70 outline-none transition-colors focus:border-foreground/40"
                        />
                      </label>

                      <p className="text-xs leading-relaxed text-muted-foreground">
                        Опишіть, коли виникла проблема,
                        як поводиться телефон та чи
                        були попередні ремонти.
                      </p>
                    </>
                  )}

                  {/* КОНТАКТЫ */}

                  <div className="border-t border-border pt-7">
                    <h3 className="mb-6 text-lg font-semibold">
                      Як з вами зв'язатися?
                    </h3>

                    <div className="grid gap-5 sm:grid-cols-2">
                      <TextField
                        label="Ім'я"
                        placeholder="Олександр Коваленко"
                        value={name}
                        onChange={setName}
                        required
                        maxLength={100}
                        autoComplete="name"
                      />

                      <TextField
                        label="Номер телефону"
                        placeholder="+380 50 555 01 23"
                        value={phone}
                        onChange={setPhone}
                        type="tel"
                        required
                        maxLength={25}
                        autoComplete="tel"
                      />
                    </div>

                    <div className="mt-5">
                      <TextField
                        label="Telegram (необов'язково)"
                        placeholder="@username"
                        value={telegram}
                        onChange={setTelegram}
                        maxLength={100}
                      />
                    </div>
                  </div>

                  {/* ДОПОЛНИТЕЛЬНЫЙ КОММЕНТАРИЙ */}

                  <label className="block">
                    <FieldLabel>
                      Додаткові побажання
                    </FieldLabel>

                    <textarea
                      value={comment}
                      onChange={(e) => setComment(e.target.value)}
                      rows={3}
                      maxLength={2000}
                      placeholder="Зручний час для зв'язку або інші побажання..."
                      className="w-full resize-none rounded-2xl border border-border bg-secondary/60 px-5 py-4 text-sm text-foreground placeholder:text-muted-foreground/70 outline-none focus:border-foreground/40"
                    />
                  </label>

                  {/* ОШИБКА */}

                  {error && (
                    <div
                      role="alert"
                      className="flex items-start gap-3 rounded-xl border border-red-500/30 bg-red-500/10 p-4 text-sm text-red-500"
                    >
                      <AlertCircle className="mt-0.5 size-4 shrink-0" />
                      <span>{error}</span>
                    </div>
                  )}

                  {/* ОТПРАВКА */}

                  <Button
                    type="submit"
                    size="lg"
                    disabled={loading}
                    className="h-13 rounded-full text-base font-semibold"
                  >
                    {loading ? (
                      <>
                        <Loader2 className="size-4 animate-spin" />
                        Надсилаємо...
                      </>
                    ) : (
                      <>
                        {plan === "repair"
                          ? "Перевірити заявку"
                          : "Отримати пропозицію"}

                        <ArrowRight className="size-4" />
                      </>
                    )}
                  </Button>

                  <p className="text-center text-xs text-muted-foreground">
                    Надсилаючи заявку, ви погоджуєтесь
                    на використання контактних даних
                    для відповіді щодо вашого звернення.
                  </p>
                </form>
              </>
            )}
          </div>
        </div>
      </div>
    </section>
  )
}
