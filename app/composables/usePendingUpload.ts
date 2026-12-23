export function usePendingUpload() {
  const pendingFile = useState<File | null>('pending-upload-file', () => null)

  function setPendingFile(file: File) {
    pendingFile.value = file
  }

  function takePendingFile() {
    const file = pendingFile.value
    pendingFile.value = null
    return file
  }

  return {
    pendingFile,
    setPendingFile,
    takePendingFile,
  }
}
