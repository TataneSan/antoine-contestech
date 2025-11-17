"use client"

export function toast(message: string, timeout = 2000) {
  window.dispatchEvent(new CustomEvent('toast', { detail: { message, timeout } }))
}

