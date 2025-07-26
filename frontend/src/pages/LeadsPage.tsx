import * as React from 'react'
import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Label } from '@/components/ui/label'
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover'
import { Calendar } from '@/components/ui/calendar'
import { useCreateUserMutation } from '@/services/lead.api'
import { DialogClose, DialogTrigger } from '@radix-ui/react-dialog'

interface LeadForm {
  leadType: string
  leadName: string
  leadSource: string
  referredBy: string
  mobile: string
  email: string
  phone: string
  contactPerson: string
  nextFollowUp: Date | null
  assignee: string
}

const defaultForm: LeadForm = {
  leadType: '',
  leadName: '',
  leadSource: '',
  referredBy: '',
  mobile: '',
  email: '',
  phone: '',
  contactPerson: '',
  nextFollowUp: null,
  assignee: '',
}

const Leads: React.FC = () => {
  const [form, setForm] = useState<LeadForm>(defaultForm)
  const [createLead, { isLoading }] = useCreateUserMutation()

  const handleChange = (field: keyof LeadForm, value: string | Date | null) => {
    setForm((prev) => ({ ...prev, [field]: value }))
  }

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    try {
      await createLead(form).unwrap()
      setForm(defaultForm)
      console.log('Lead submitted successfully!')
    } catch (error) {
      console.error('Failed to submit lead:', error)
    }
  }

  return (
    <>
      <div className="min-h-screen bg-white p-4 sm:p-6 lg:p-8 font-sans text-gray-900">
        <header className="flex justify-between items-center mb-8 pb-4 border-b">

          <h2 className="text-2xl font-bold my-3">Leads Management</h2>
          <hr />
        </header>
        <Dialog>
          <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-6 gap-4 my-5">
            <div className="flex flex-col sm:flex-row flex-wrap gap-3 w-full md:w-auto">
              <Input className="sm:w-64 w-full" placeholder="Name, Mobile, Email, etc" />

              <Select>
                <SelectTrigger className="sm:w-[180px] w-full">
                  <SelectValue placeholder="All Statuses" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="apple">New</SelectItem>
                  <SelectItem value="banana">Contacted</SelectItem>
                  <SelectItem value="banana">Qualified</SelectItem>
                  <SelectItem value="banana">Converted</SelectItem>
                  <SelectItem value="banana">Disqualified</SelectItem>
                </SelectContent>
              </Select>

              <Select>
                <SelectTrigger className="sm:w-[180px] w-full">
                  <SelectValue placeholder="All Sources" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="apple">Website</SelectItem>
                  <SelectItem value="banana">Referral</SelectItem>
                  <SelectItem value="banana">Cold Call</SelectItem>
                  <SelectItem value="banana">Event</SelectItem>
                  <SelectItem value="banana">Partner</SelectItem>
                  <SelectItem value="banana">Social Media</SelectItem>
                  <SelectItem value="banana">Other</SelectItem>
                </SelectContent>
              </Select>

              <Select>
                <SelectTrigger className="sm:w-[180px] w-full">
                  <SelectValue placeholder="All Owners" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="apple">Clark Kent</SelectItem>
                  <SelectItem value="banana">Lois Lane</SelectItem>
                  <SelectItem value="banana">Bruce Wanye</SelectItem>
                  <SelectItem value="banana">Diane Prince</SelectItem>
                </SelectContent>
              </Select>

              <Button variant="outline" className="bg-secondary cursor-pointer">
                Clear Filters
              </Button>

              <DialogTrigger asChild>
                <Button variant="outline" className="bg-black text-white cursor-pointer">
                  Add New Lead
                </Button>
              </DialogTrigger>
            </div>
          </div>

          <DialogContent className="sm:max-w-[800px]">
            <DialogHeader>
              <DialogTitle>Add New Lead</DialogTitle>
            </DialogHeader>

            <form onSubmit={handleSubmit}>
              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4 mt-4">
                <div className="flex flex-col space-y-1">
                  <Label className="text-sm">Lead Type</Label>
                  <Select onValueChange={(val) => handleChange('leadType', val)}>
                    <SelectTrigger className="w-full">
                      <SelectValue placeholder="Select lead type" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="dealer">Dealer</SelectItem>
                      <SelectItem value="end-user">End User</SelectItem>
                      <SelectItem value="corporate">Corporate User</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="flex flex-col space-y-1">
                  <Label className="text-sm">Lead Name</Label>
                  <Input
                    type="text"
                    placeholder="eg: John Smith"
                    value={form.leadName}
                    onChange={(e) => handleChange('leadName', e.target.value)}
                  />
                </div>

                <div className="flex flex-col space-y-1">
                  <Label className="text-sm">Lead Source</Label>
                  <Select onValueChange={(val) => handleChange('leadSource', val)}>
                    <SelectTrigger className="w-full">
                      <SelectValue placeholder="Select lead source" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="personal">Personal Meeting</SelectItem>
                      <SelectItem value="adwords">Adwords</SelectItem>
                      <SelectItem value="google">Google</SelectItem>
                      <SelectItem value="website">Website</SelectItem>
                      <SelectItem value="referral">Referral</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="flex flex-col space-y-1">
                  <Label className="text-sm">Referred By Customer</Label>
                  <Input
                    placeholder="Customer Name"
                    value={form.referredBy}
                    onChange={(e) => handleChange('referredBy', e.target.value)}
                  />
                </div>

                <div className="flex flex-col space-y-1">
                  <Label className="text-sm">Mobile Number</Label>
                  <div className="flex">
                    <Button type="button" className="rounded-r-none bg-gray-200 text-black border border-r-0">
                      +91
                    </Button>
                    <Input
                      type="text"
                      className="rounded-l-none"
                      placeholder="eg: 99xxxxxxxx"
                      value={form.mobile}
                      onChange={(e) => handleChange('mobile', e.target.value)}
                    />
                  </div>
                </div>

                <div className="flex flex-col space-y-1">
                  <Label className="text-sm">Email ID</Label>
                  <Input
                    type="email"
                    placeholder="eg: example@example.com"
                    value={form.email}
                    onChange={(e) => handleChange('email', e.target.value)}
                  />
                </div>

                <div className="flex flex-col space-y-1">
                  <Label className="text-sm">Phone Number</Label>
                  <Input
                    type="text"
                    placeholder="eg: 99xxxxxxxx"
                    value={form.phone}
                    onChange={(e) => handleChange('phone', e.target.value)}
                  />
                </div>

                <div className="flex flex-col space-y-1">
                  <Label className="text-sm">Contact Person</Label>
                  <Input
                    type="text"
                    placeholder="Type contact person"
                    value={form.contactPerson}
                    onChange={(e) => handleChange('contactPerson', e.target.value)}
                  />
                </div>

                <div className="flex flex-col space-y-1">
                  <Label className="text-sm">Next Follow Up</Label>
                  <Popover>
                    <PopoverTrigger asChild>
                      <Button variant="outline" className="w-full justify-start text-left font-normal">
                        {form.nextFollowUp ? form.nextFollowUp.toDateString() : 'Select date'}
                      </Button>
                    </PopoverTrigger>
                    <PopoverContent className="w-auto p-0" align="start">
                      <Calendar
                        mode="single"
                        selected={form.nextFollowUp || undefined}
                        onSelect={(date) => handleChange('nextFollowUp', date || null)}
                      />
                    </PopoverContent>
                  </Popover>
                </div>

                <div className="flex flex-col space-y-1">
                  <Label className="text-sm">Assignee</Label>
                  <Select onValueChange={(val) => handleChange('assignee', val)}>
                    <SelectTrigger className="w-full">
                      <SelectValue placeholder="Select Assignee" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="admin">Admin</SelectItem>
                      <SelectItem value="manager">Manager</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <DialogFooter className="mt-6">
                <DialogClose asChild>
                  <Button className="cursor-pointer" variant="outline">
                    Cancel
                  </Button>
                </DialogClose>
                <Button type="submit" disabled={isLoading}>
                  {isLoading ? 'Submitting...' : 'Add Lead'}
                </Button>
              </DialogFooter>
            </form>
          </DialogContent>
        </Dialog>
      </div>
    </>
  )
}

export default Leads