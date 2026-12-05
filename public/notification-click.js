// Tapping a notification opens Taap on the Reminders screen.
self.addEventListener('notificationclick', (event) => {
  event.notification.close()
  const url = self.registration.scope + '#/notifications'
  event.waitUntil(
    self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then((tabs) => {
      const tab = tabs.find((t) => t.url.startsWith(self.registration.scope))
      return tab ? tab.focus().then((t) => t.navigate(url)) : self.clients.openWindow(url)
    }),
  )
})
