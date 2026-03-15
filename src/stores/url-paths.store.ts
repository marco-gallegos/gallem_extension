export interface Environment {
  id: string
  name: string
  baseUrl: string
}

export interface UrlPath {
  id: string
  path: string
  name?: string
}

function generateId(): string {
  return Date.now().toString(36) + Math.random().toString(36).substring(2)
}

export const useUrlPathsStore = defineStore("url-paths", () => {
  const { data: environments } = useBrowserSyncStorage<Environment[]>(
    "environments",
    [],
  )

  const { data: urlPaths } = useBrowserSyncStorage<UrlPath[]>("url-paths", [])

  const { data: selectedEnvironmentId } = useBrowserSyncStorage<string | null>(
    "selected-environment-id",
    null,
  )

  const selectedEnvironment = computed(() => {
    if (!selectedEnvironmentId.value || !environments.value) return null
    return (
      environments.value.find((e) => e.id === selectedEnvironmentId.value) ||
      null
    )
  })

  function addEnvironment(name: string, baseUrl: string): void {
    const newEnv: Environment = {
      id: generateId(),
      name,
      baseUrl: baseUrl.replace(/\/$/, ""),
    }
    environments.value = [...(environments.value || []), newEnv]
    if (!selectedEnvironmentId.value) {
      selectedEnvironmentId.value = newEnv.id
    }
  }

  function updateEnvironment(id: string, name: string, baseUrl: string): void {
    if (!environments.value) return
    environments.value = environments.value.map((e) =>
      e.id === id ? { ...e, name, baseUrl: baseUrl.replace(/\/$/, "") } : e,
    )
  }

  function deleteEnvironment(id: string): void {
    if (!environments.value) return
    environments.value = environments.value.filter((e) => e.id !== id)
    if (selectedEnvironmentId.value === id) {
      selectedEnvironmentId.value = environments.value[0]?.id || null
    }
  }

  function addUrlPath(path: string, name?: string): void {
    let cleanPath = path.startsWith("/") ? path : "/" + path
    const newPath: UrlPath = {
      id: generateId(),
      path: cleanPath,
      name,
    }
    urlPaths.value = [...(urlPaths.value || []), newPath]
  }

  function updateUrlPath(id: string, path: string, name?: string): void {
    if (!urlPaths.value) return
    let cleanPath = path.startsWith("/") ? path : "/" + path
    urlPaths.value = urlPaths.value.map((p) =>
      p.id === id ? { ...p, path: cleanPath, name } : p,
    )
  }

  function deleteUrlPath(id: string): void {
    if (!urlPaths.value) return
    urlPaths.value = urlPaths.value.filter((p) => p.id !== id)
  }

  function openUrl(path: string): void {
    if (!selectedEnvironment.value) {
      console.error("No environment selected")
      return
    }
    const fullUrl = `${selectedEnvironment.value.baseUrl}${path}`
    chrome.tabs.create({ url: fullUrl, active: true })
  }

  return {
    environments,
    urlPaths,
    selectedEnvironmentId,
    selectedEnvironment,
    addEnvironment,
    updateEnvironment,
    deleteEnvironment,
    addUrlPath,
    updateUrlPath,
    deleteUrlPath,
    openUrl,
  }
})
