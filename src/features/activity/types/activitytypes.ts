export type ActivityEntity =
  | 'job'
  | 'machine'
  | 'customer'
  | 'inventory'
  | 'pricing'
  | 'invoice'
  | 'payment'
  | 'ledger'
  | 'team'
  | 'settings'

export interface ActivityEntry {
  id: string
  actorId: string
  actorName: string
  action: string
  entity: ActivityEntity
  entityId: string
  timestamp: string
  previousValue?: string
  newValue?: string
  sensitive: boolean
}
