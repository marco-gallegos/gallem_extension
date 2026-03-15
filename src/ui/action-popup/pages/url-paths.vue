<script setup lang="ts">
import { useUrlPathsStore } from "src/stores/url-paths.store"

import type { Environment, UrlPath } from "src/stores/url-paths.store"

const store = useUrlPathsStore()

const newEnvName = ref("")
const newEnvUrl = ref("")
const newPathValue = ref("")
const newPathName = ref("")
const activeTab = ref<"paths" | "environments">("paths")
const editingEnv = ref<string | null>(null)
const editingPath = ref<string | null>(null)

function addEnvironment(): void {
  if (!newEnvName.value.trim() || !newEnvUrl.value.trim()) return
  store.addEnvironment(newEnvName.value.trim(), newEnvUrl.value.trim())
  newEnvName.value = ""
  newEnvUrl.value = ""
}

function addUrlPath(): void {
  if (!newPathValue.value.trim()) return
  store.addUrlPath(
    newPathValue.value.trim(),
    newPathName.value.trim() || undefined,
  )
  newPathValue.value = ""
  newPathName.value = ""
}

function startEditEnv(id: string): void {
  const env = store.environments?.find((e: Environment) => e.id === id)
  if (env) {
    newEnvName.value = env.name
    newEnvUrl.value = env.baseUrl
    editingEnv.value = id
  }
}

function saveEditEnv(): void {
  if (!editingEnv.value || !newEnvName.value.trim() || !newEnvUrl.value.trim())
    return
  store.updateEnvironment(
    editingEnv.value,
    newEnvName.value.trim(),
    newEnvUrl.value.trim(),
  )
  cancelEditEnv()
}

function cancelEditEnv(): void {
  editingEnv.value = null
  newEnvName.value = ""
  newEnvUrl.value = ""
}

function startEditPath(id: string): void {
  const path = store.urlPaths?.find((p: UrlPath) => p.id === id)
  if (path) {
    newPathValue.value = path.path
    newPathName.value = path.name || ""
    editingPath.value = id
  }
}

function saveEditPath(): void {
  if (!editingPath.value || !newPathValue.value.trim()) return
  store.updateUrlPath(
    editingPath.value,
    newPathValue.value.trim(),
    newPathName.value.trim() || undefined,
  )
  cancelEditPath()
}

function cancelEditPath(): void {
  editingPath.value = null
  newPathValue.value = ""
  newPathName.value = ""
}
</script>

<template>
  <div class="p-4">
    <div class="flex items-center justify-between mb-4">
      <h1 class="text-lg font-semibold">URL Paths</h1>
      <USelect
        v-model="store.selectedEnvironmentId"
        :items="
          store.environments?.map((e: Environment) => ({
            label: e.name,
            value: e.id,
          })) || []
        "
        placeholder="Select environment"
        class="w-40"
      />
    </div>

    <div
      v-if="!store.environments?.length && activeTab === 'paths'"
      class="text-center py-8 text-gray-500"
    >
      <p class="mb-2">No environments configured</p>
      <UButton
        variant="subtle"
        @click="activeTab = 'environments'"
      >
        Add Environment
      </UButton>
    </div>

    <div
      v-else-if="store.selectedEnvironment && store.urlPaths?.length"
      class="space-y-2 mb-4"
    >
      <div
        v-for="path in store.urlPaths"
        :key="path.id"
        class="flex items-center justify-between p-2 rounded border bg-base"
      >
        <div
          class="flex-1 min-w-0 cursor-pointer"
          @click="store.openUrl(path.path)"
        >
          <div class="font-medium truncate">{{ path.name || path.path }}</div>
          <div class="text-xs text-gray-500 truncate">
            {{ store.selectedEnvironment.baseUrl }}{{ path.path }}
          </div>
        </div>
        <div class="flex gap-1 ml-2">
          <UButton
            icon="ph:pencil"
            size="xs"
            variant="ghost"
            @click="startEditPath(path.id)"
          />
          <UButton
            icon="ph:trash"
            size="xs"
            variant="ghost"
            color="error"
            @click="store.deleteUrlPath(path.id)"
          />
        </div>
      </div>
    </div>

    <div
      v-else-if="activeTab === 'paths'"
      class="text-center py-8 text-gray-500"
    >
      <p>No paths saved yet</p>
    </div>

    <UTabs
      v-model="activeTab"
      :items="[
        { label: 'Paths', slot: 'paths' },
        { label: 'Environments', slot: 'environments' },
      ]"
      class="mt-4"
    >
      <template #paths>
        <div class="space-y-3 mt-4">
          <div
            v-if="editingPath"
            class="space-y-2 p-3 border rounded"
          >
            <UInput
              v-model="newPathValue"
              placeholder="/dashboard/users"
            />
            <UInput
              v-model="newPathName"
              placeholder="Label (optional)"
            />
            <div class="flex gap-2">
              <UButton
                size="sm"
                @click="saveEditPath"
              >
                Save
              </UButton>
              <UButton
                size="sm"
                variant="ghost"
                @click="cancelEditPath"
              >
                Cancel
              </UButton>
            </div>
          </div>
          <div
            v-else
            class="flex gap-2"
          >
            <UInput
              v-model="newPathValue"
              placeholder="/path"
              class="flex-1"
              @keyup.enter="addUrlPath"
            />
            <UInput
              v-model="newPathName"
              placeholder="Label (optional)"
              class="w-32"
            />
            <UButton
              icon="ph:plus"
              @click="addUrlPath"
            />
          </div>
        </div>
      </template>

      <template #environments>
        <div class="space-y-3 mt-4">
          <div class="space-y-2">
            <UInput
              v-model="newEnvName"
              placeholder="Environment name"
            />
            <UInput
              v-model="newEnvUrl"
              placeholder="https://example.com"
            />
            <UButton
              :disabled="!newEnvName.trim() || !newEnvUrl.trim()"
              @click="addEnvironment"
            >
              Add Environment
            </UButton>
          </div>

          <div
            v-if="editingEnv"
            class="space-y-2 p-3 border rounded"
          >
            <UInput
              v-model="newEnvName"
              placeholder="Environment name"
            />
            <UInput
              v-model="newEnvUrl"
              placeholder="https://example.com"
            />
            <div class="flex gap-2">
              <UButton
                size="sm"
                @click="saveEditEnv"
              >
                Save
              </UButton>
              <UButton
                size="sm"
                variant="ghost"
                @click="cancelEditEnv"
              >
                Cancel
              </UButton>
            </div>
          </div>

          <div
            v-for="env in store.environments"
            :key="env.id"
            class="flex items-center justify-between p-2 rounded border"
          >
            <div class="min-w-0">
              <div class="font-medium">{{ env.name }}</div>
              <div class="text-xs text-gray-500 truncate">
                {{ env.baseUrl }}
              </div>
            </div>
            <div class="flex gap-1 ml-2">
              <UButton
                icon="ph:pencil"
                size="xs"
                variant="ghost"
                @click="startEditEnv(env.id)"
              />
              <UButton
                icon="ph:trash"
                size="xs"
                variant="ghost"
                color="error"
                @click="store.deleteEnvironment(env.id)"
              />
            </div>
          </div>
        </div>
      </template>
    </UTabs>
  </div>
</template>
