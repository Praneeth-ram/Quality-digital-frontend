// import {
//   Plus,
//   Printer,
//   CheckCircle2,
//   Clock3,
//   AlertTriangle,
// } from "lucide-react"

// import { Button } from "@/components/ui/button"
// import { Card, CardContent } from "@/components/ui/card"
// import { Input } from "@/components/ui/input"
// import { Badge } from "@/components/ui/badge"

// function App() {
//   return (
//     <div className="min-h-screen bg-background p-6 md:p-12">
//       <main className="mx-auto max-w-5xl space-y-8">

//         {/* Brand introduction */}
//         <header className="space-y-3">
//           <Badge className="bg-accent text-accent-foreground">
//             Design System v1.0
//           </Badge>

//           <h1 className="text-4xl font-bold md:text-5xl">
//             Quality Digital
//           </h1>

//           <p className="text-muted-foreground">
//             PrintFlow — From order to delivery.
//           </p>
//         </header>

//         {/* Action buttons */}
//         <section className="flex flex-wrap gap-3">
//           <Button>
//             <Plus className="size-4" />
//             Create Job
//           </Button>

//           <Button variant="outline">
//             View Production
//           </Button>

//           <Button variant="secondary">
//             View Details
//           </Button>
//         </section>

//         {/* Dashboard cards */}
//         <section className="grid gap-4 sm:grid-cols-3">
//           <Card className="shadow-sm">
//             <CardContent className="space-y-3 p-6">
//               <Printer className="size-6 text-primary" />

//               <p className="text-sm text-muted-foreground">
//                 Active Jobs
//               </p>

//               <h2 className="text-3xl font-bold">24</h2>
//             </CardContent>
//           </Card>

//           <Card className="shadow-sm">
//             <CardContent className="space-y-3 p-6">
//               <CheckCircle2 className="size-6 text-success" />

//               <p className="text-sm text-muted-foreground">
//                 Completed
//               </p>

//               <h2 className="text-3xl font-bold">18</h2>
//             </CardContent>
//           </Card>

//           <Card className="shadow-sm">
//             <CardContent className="space-y-3 p-6">
//               <Clock3 className="size-6 text-warning" />

//               <p className="text-sm text-muted-foreground">
//                 Due Today
//               </p>

//               <h2 className="text-3xl font-bold">8</h2>
//             </CardContent>
//           </Card>
//         </section>

//         {/* Status indicators */}
//         <section className="space-y-4">
//           <h2 className="text-xl">Status indicators</h2>

//           <div className="flex flex-wrap gap-3">
//             <Badge className="bg-success-background text-success">
//               Completed
//             </Badge>

//             <Badge className="bg-info-background text-info">
//               Processing
//             </Badge>

//             <Badge className="bg-warning-background text-warning">
//               Pending
//             </Badge>

//             <Badge className="bg-error-background text-error">
//               Overdue
//             </Badge>
//           </div>
//         </section>

//         {/* Form elements */}
//         <section className="space-y-4">
//           <h2 className="text-xl">Form elements</h2>

//           <div className="flex max-w-lg flex-wrap gap-3">
//             <Input
//               placeholder="Search by Job ID or customer..."
//               className="min-w-0 flex-1 bg-card"
//             />

//             <Button>Search</Button>
//           </div>
//         </section>

//         {/* Attention notification */}
//         <div className="flex items-center gap-3 rounded-lg bg-warning-background p-4 text-warning">
//           <AlertTriangle className="size-5 shrink-0" />

//           <p className="text-sm font-medium">
//             3 jobs require your attention.
//           </p>
//         </div>

//       </main>
//     </div>
//   )
// }

// export default App


import { BrowserRouter } from 'react-router-dom'

import AppRoutes from '@/routes/AppRoutes'

function App() {
  return (
    <BrowserRouter>
      <AppRoutes />
    </BrowserRouter>
  )
}

export default App