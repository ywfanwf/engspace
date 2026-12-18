type UploadHandler = () => void

const uploadHandler = shallowRef<UploadHandler | null>(null)

export function useUploadAction() {
  function register(handler: UploadHandler) {
    onMounted(() => {
      uploadHandler.value = handler
    })

    onBeforeUnmount(() => {
      if (uploadHandler.value === handler) {
        uploadHandler.value = null
      }
    })
  }

  async function triggerUpload() {
    if (uploadHandler.value) {
      uploadHandler.value()
      return
    }

    await navigateTo('/#top')
  }

  return {
    register,
    triggerUpload,
  }
}
