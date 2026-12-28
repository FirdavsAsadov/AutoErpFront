<script setup>
import { computed, onMounted, reactive, ref } from 'vue'
import { Pencil, Plus, Trash2 } from '@lucide/vue'
import { useToastStore } from '@/store/toast'
import { errorMessage } from '@/utils/errors'
import ConfirmDelete from '@/components/ui/ConfirmDelete.vue'
import FormField from '@/components/ui/FormField.vue'
import ListState from '@/components/ui/ListState.vue'
import ModalDialog from '@/components/ui/ModalDialog.vue'

const props = defineProps({
  title: { type: String, required: true },
  noun: { type: String, required: true },
  collection: { type: Object, required: true },
  // { key, label, value? } – value(row) overrides the plain row[key] cell.
  columns: { type: Array, required: true },
  // { key, label, type?, options?, required?, hint? } – required may be a function of isEditing.
  fields: { type: Array, required: true },
  nameKey: { type: String, default: 'name' },
})

const toast = useToastStore()
const search = ref('')
const editing = ref(null)
const deleting = ref(null)
const form = reactive({})
const saving = ref(false)
const formError = ref('')

const cell = (row, column) => (column.value ? column.value(row) : row[column.key]) ?? '–'
const isRequired = (field) => (typeof field.required === 'function' ? field.required(Boolean(editing.value?.id)) : field.required)

const rows = computed(() => {
  const query = search.value.trim().toLowerCase()
  if (!query) return props.collection.items
  return props.collection.items.filter((row) => props.columns.some((column) => String(cell(row, column)).toLowerCase().includes(query)))
})

function open(row = {}) {
  for (const field of props.fields) form[field.key] = field.type === 'password' ? '' : (row[field.key] ?? '')
  formError.value = ''
  editing.value = row
}

async function save() {
  saving.value = true
  formError.value = ''
  const { id } = editing.value
  const body = Object.fromEntries(Object.entries(form).filter(([, value]) => value !== ''))
  try {
    await props.collection.save(id, body)
    toast.success(`${id ? 'Saved' : 'Added'} ${form[props.nameKey]}`)
    editing.value = null
  } catch (err) {
    formError.value = errorMessage(err)
  } finally {
    saving.value = false
  }
}

onMounted(() => props.collection.load())
</script>

<template>
  <div class="mx-auto max-w-5xl">
    <div class="mb-4 flex flex-wrap items-center gap-3">
      <h1 class="mr-auto text-3xl">{{ title }}</h1>
      <input v-model="search" type="search" class="field w-full sm:w-56" :placeholder="`Find a ${noun}`" :aria-label="`Find a ${noun}`" />
      <button class="btn btn-primary" @click="open()"><Plus class="size-4" />Add {{ noun }}</button>
    </div>

    <div class="panel relative overflow-x-auto">
      <ListState
        :loading="collection.loading && !collection.loaded"
        :error="collection.error"
        :empty="!rows.length"
        :empty-text="search ? `No ${noun} matches “${search}”.` : `No ${title.toLowerCase()} yet. Add the first one.`"
        @retry="collection.load()"
      >
        <table class="table-base">
          <thead>
            <tr>
              <th v-for="column in columns" :key="column.key">{{ column.label }}</th>
              <th class="w-24"><span class="sr-only">Actions</span></th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="row in rows" :key="row.id" class="hover:bg-raised">
              <td v-for="(column, i) in columns" :key="column.key" :class="i ? 'text-muted' : 'font-medium'">{{ cell(row, column) }}</td>
              <td class="py-1.5!">
                <div class="flex justify-end">
                  <button class="btn-icon" :aria-label="`Edit ${row[nameKey]}`" @click="open(row)"><Pencil class="size-4" /></button>
                  <button class="btn-icon hover:text-bad" :aria-label="`Delete ${row[nameKey]}`" @click="deleting = row"><Trash2 class="size-4" /></button>
                </div>
              </td>
            </tr>
          </tbody>
        </table>
      </ListState>
    </div>

    <ModalDialog v-if="editing" :title="`${editing.id ? 'Edit' : 'Add'} ${noun}`" @close="editing = null">
      <form class="space-y-4 p-5" @submit.prevent="save">
        <FormField v-for="field in fields" :key="field.key" :label="field.label" :hint="field.hint">
          <select v-if="field.options" v-model="form[field.key]" class="field" :required="isRequired(field)">
            <option value="">Choose…</option>
            <option v-for="option in field.options" :key="option.id" :value="option.id">{{ option.name }}</option>
          </select>
          <input
            v-else
            v-model.trim="form[field.key]"
            class="field"
            :type="field.type ?? 'text'"
            :required="isRequired(field)"
            :autocomplete="field.type === 'password' ? 'new-password' : 'off'"
          />
        </FormField>
        <p v-if="formError" class="text-bad" role="alert">{{ formError }}</p>
        <div class="flex justify-end gap-2 pt-1">
          <button type="button" class="btn btn-quiet" @click="editing = null">Cancel</button>
          <button class="btn btn-primary" :disabled="saving">{{ saving ? 'Saving…' : editing.id ? 'Save' : `Add ${noun}` }}</button>
        </div>
      </form>
    </ModalDialog>

    <ConfirmDelete v-if="deleting" :name="deleting[nameKey]" :action="() => collection.remove(deleting.id)" @close="deleting = null" />
  </div>
</template>
