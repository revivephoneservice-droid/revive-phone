"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { createClient } from "@/lib/supabase";
import type { AdminProduct, Category } from "@/lib/admin-products";

type Props = {
  supabase: ReturnType<typeof createClient>;
  categories: Category[];
  products: AdminProduct[];
  onChanged: (categories: Category[]) => void;
};

export function CategoryManager({ supabase, categories, products, onChanged }: Props) {
  const [name, setName] = useState("");
  const [editing, setEditing] = useState<Category | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  function beginEdit(category: Category) {
    setEditing(category);
    setName(category.name);
    setError("");
  }

  async function save() {
    const value = name.trim().replace(/\s+/g, " ");
    if (!value || value.length > 80) {
      setError("Название должно содержать от 1 до 80 символов.");
      return;
    }
    if (categories.some((category) =>
      category.name.toLocaleLowerCase() === value.toLocaleLowerCase() && category.id !== editing?.id
    )) {
      setError("Такая категория уже существует.");
      return;
    }
    setBusy(true);
    setError("");
    try {
      // Stable opaque slug: renaming never breaks old catalog URLs.
      const result = editing
        ? await supabase.from("categories").update({ name: value }).eq("id", editing.id)
            .select("id, name, slug").single()
        : await supabase.from("categories").insert({
            id: crypto.randomUUID(),
            name: value,
            slug: `category-${crypto.randomUUID()}`,
          }).select("id, name, slug").single();
      if (result.error) throw result.error;
      if (!result.data) throw new Error("Категория не сохранена.");
      const updated = editing
        ? categories.map((category) => category.id === editing.id ? result.data as Category : category)
        : [...categories, result.data as Category];
      onChanged(updated.sort((a, b) => a.name.localeCompare(b.name, "uk")));
      setName("");
      setEditing(null);
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Не удалось сохранить категорию.");
    } finally {
      setBusy(false);
    }
  }

  async function remove(category: Category) {
    const count = products.filter((product) => product.category_id === category.id).length;
    if (count) {
      setError(`Категория «${category.name}» используется в ${count} товарах. Сначала переназначьте их.`);
      return;
    }
    if (!window.confirm(`Удалить категорию «${category.name}»?`)) return;
    setBusy(true);
    setError("");
    try {
      const { data, error: deleteError } = await supabase.from("categories")
        .delete().eq("id", category.id).select("id").single();
      if (deleteError) throw deleteError;
      if (!data) throw new Error("Категория не удалена.");
      onChanged(categories.filter((item) => item.id !== category.id));
      if (editing?.id === category.id) { setEditing(null); setName(""); }
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Не удалось удалить категорию.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <section className="space-y-4 rounded-xl border p-4" aria-labelledby="category-manager-heading">
      <div>
        <h2 id="category-manager-heading" className="text-lg font-semibold">Категории товаров</h2>
        <p className="text-sm text-muted-foreground">Изменения появятся в фильтрах каталога после обновления страницы.</p>
      </div>
      <div className="flex flex-col gap-2 sm:flex-row">
        <Input
          aria-label={editing ? "Новое название категории" : "Название новой категории"}
          placeholder="Название категории"
          maxLength={80}
          value={name}
          disabled={busy}
          onChange={(event) => setName(event.target.value)}
          onKeyDown={(event) => { if (event.key === "Enter") { event.preventDefault(); void save(); } }}
        />
        <Button type="button" disabled={busy || !name.trim()} onClick={() => void save()}>
          {editing ? "Сохранить" : "Создать категорию"}
        </Button>
        {editing && <Button type="button" variant="outline" disabled={busy}
          onClick={() => { setEditing(null); setName(""); setError(""); }}>Отмена</Button>}
      </div>
      {error && <p role="alert" className="text-sm text-destructive">{error}</p>}
      <ul className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
        {categories.map((category) => {
          const count = products.filter((product) => product.category_id === category.id).length;
          return <li key={category.id} className="flex items-center justify-between gap-2 rounded-md border p-2">
            <span className="min-w-0 truncate text-sm">{category.name} <span className="text-muted-foreground">({count})</span></span>
            <span className="flex shrink-0 gap-1">
              <Button type="button" size="sm" variant="outline" disabled={busy} onClick={() => beginEdit(category)} aria-label={`Переименовать ${category.name}`}>Изменить</Button>
              <Button type="button" size="sm" variant="outline" disabled={busy || count > 0} onClick={() => void remove(category)} aria-label={`Удалить ${category.name}`}>Удалить</Button>
            </span>
          </li>;
        })}
      </ul>
    </section>
  );
}
