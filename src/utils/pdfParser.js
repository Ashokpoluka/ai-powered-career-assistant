import * as pdfjsLib from 'pdfjs-dist'
import pdfjsWorker from 'pdfjs-dist/build/pdf.worker.min.mjs?url'

pdfjsLib.GlobalWorkerOptions.workerSrc = pdfjsWorker

/**
 * Extracts plain text from an uploaded PDF File object.
 * @param {File} file 
 * @returns {Promise<string>}
 */
export const parsePdfText = async (file) => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    
    reader.onload = async (event) => {
      try {
        const typedarray = new Uint8Array(event.target.result)
        const loadingTask = pdfjsLib.getDocument({ data: typedarray })
        
        const pdf = await loadingTask.promise
        let fullText = ''
        
        for (let i = 1; i <= pdf.numPages; i++) {
          const page = await pdf.getPage(i)
          const textContent = await page.getTextContent()
          const pageText = textContent.items.map((item) => item.str).join(' ')
          fullText += pageText + '\n'
        }
        
        if (!fullText.trim()) {
          reject(new Error('We found no readable text in this PDF. It might be scanned or blank.'))
        } else {
          resolve(fullText)
        }
      } catch (error) {
        console.error('Error parsing PDF content:', error)
        reject(new Error('Failed to parse PDF file. Ensure the document is not corrupted.'))
      }
    }
    
    reader.onerror = () => {
      reject(new Error('Error reading resume file.'))
    }
    
    reader.readAsArrayBuffer(file)
  })
}

export default parsePdfText
