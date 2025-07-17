import * as React from 'react'
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue, } from "@/components/ui/select";
import { Label } from '@radix-ui/react-label';
import { SelectGroup, SelectLabel } from '@radix-ui/react-select';
import { FaFilterCircleXmark, FaPlus } from "react-icons/fa6";
import { RiLayoutHorizontalLine } from "react-icons/ri";


const leads: React.FC = () => {

    return <>

        <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-6 gap-4">
            <h3 className="text-2xl font-semibold">Leads</h3>

            <div className="flex flex-col sm:flex-row flex-wrap gap-3 w-full md:w-auto">

                <Input
                    className="sm:w-64 w-full"
                    placeholder="Name, Mobile, Email, etc"
                />


                <Select>
                    <SelectTrigger className="sm:w-[180px] w-full">
                        <SelectValue placeholder="Select lead status" />
                    </SelectTrigger>
                    <SelectContent>
                        <SelectGroup>
                            <SelectLabel>Fruits</SelectLabel>
                            <SelectItem value="apple">Apple</SelectItem>
                            <SelectItem value="banana">Banana</SelectItem>
                            <SelectItem value="blueberry">Blueberry</SelectItem>
                            <SelectItem value="grapes">Grapes</SelectItem>
                            <SelectItem value="pineapple">Pineapple</SelectItem>
                        </SelectGroup>
                    </SelectContent>
                </Select>


                <Select>
                    <SelectTrigger className="sm:w-[180px] w-full">
                        <SelectValue placeholder="Select assignee name" />
                    </SelectTrigger>
                    <SelectContent>
                        <SelectGroup>
                            <SelectLabel>Fruits</SelectLabel>
                            <SelectItem value="apple">Apple</SelectItem>
                            <SelectItem value="banana">Banana</SelectItem>
                            <SelectItem value="blueberry">Blueberry</SelectItem>
                            <SelectItem value="grapes">Grapes</SelectItem>
                            <SelectItem value="pineapple">Pineapple</SelectItem>
                        </SelectGroup>
                    </SelectContent>
                </Select>

                <Button variant="outline" className='text-blue-600 border-blue-600'>All Filters</Button>

                <div className="flex gap-2">
                    <Button className="p-2 text-blue-600 border-blue-600" variant="outline">
                        <FaFilterCircleXmark />
                    </Button>
                    <Button className="p-2 text-blue-600 border-blue-600" variant="outline">
                        <RiLayoutHorizontalLine />
                    </Button>
                    <Button className="p-2 text-blue-600 border-blue-600" variant="outline">
                        <FaPlus />
                    </Button>
                </div>
            </div>
        </div>




        <h2 className='text-2xl font-bold my-3'>Lead Information</h2>
        <hr />
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4 mt-4">

            {/* First Row Start */}
            <div className="flex flex-col space-y-1">
                <Label className="text-sm">Lead Type</Label>
                <Select>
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
                <Input type="text" placeholder="eg:John Smith" />
            </div>


            <div className="flex flex-col space-y-1">
                <Label className="text-sm">Lead Source</Label>
                <Select>
                    <SelectTrigger className="w-full">
                        <SelectValue placeholder="Select lead source type" />
                    </SelectTrigger>
                    <SelectContent>
                        <SelectItem value="new">Personal Metting</SelectItem>
                        <SelectItem value="existing">Adwords</SelectItem>
                        <SelectItem value="vip">Google</SelectItem>
                        <SelectItem value="vip">Website</SelectItem>
                        <SelectItem value="vip">Referral</SelectItem>
                    </SelectContent>
                </Select>
            </div>

            {/* First Row End */}

            {/* Second Row Start */}
            <div className="flex flex-col space-y-1">
                <Label className="text-sm">Referred By Customer</Label>
                <Select>
                    <SelectTrigger className="w-full">
                        <SelectValue placeholder="Search by name, mobile, email" />
                    </SelectTrigger>
                    <SelectContent>
                        <SelectItem value="new">Personal Metting</SelectItem>
                        <SelectItem value="existing">Adwords</SelectItem>
                        <SelectItem value="vip">Google</SelectItem>
                        <SelectItem value="vip">Website</SelectItem>
                        <SelectItem value="vip">Referral</SelectItem>
                    </SelectContent>
                </Select>
            </div>

            <div className="flex flex-col space-y-1">
                <Label className="text-sm">Mobile Number</Label>
                <div className="flex">
                    <Button
                        type="button"
                        className="rounded-r-none bg-gray-200 text-black border border-r-0 hover:bg-gray-200 hover:text-black"
                    >
                        +91
                    </Button>
                    <Input
                        type="text"
                        placeholder="eg: 99xxxxxxxx"
                        className="rounded-l-none"
                    />
                </div>
            </div>

            <div className="flex flex-col space-y-1">
                <Label className="text-sm">Email ID</Label>
                <Input type="text" placeholder="eg:example@example.com" />
            </div>

            {/* Second Row End */}

            {/* Thired Row Start */}
            <div className="flex flex-col space-y-1">
                <Label className="text-sm">Phone Number</Label>
                <Input type="text" placeholder="eg:99xxxxxxxx" />
            </div>

            <div className="flex flex-col space-y-1">
                <Label className="text-sm">Contact Person</Label>
                <Input type="text" placeholder="Type contact person" />
            </div>

            <div className="flex flex-col space-y-1">
                <Label className="text-sm">Phone Number</Label>
                <Input type="text" placeholder="eg:99xxxxxxxx" />
            </div>
            {/* Thired Row End */}

            {/* Four Row Start */}
            <div className="flex flex-col space-y-1">
                <Label className="text-sm">Assignee</Label>
                <Select>
                    <SelectTrigger className="w-full">
                        <SelectValue placeholder="Selected Assignee" />
                    </SelectTrigger>
                    <SelectContent side="bottom" sideOffset={4} avoidCollisions={false}>
                        <SelectItem value="new">Personal Metting</SelectItem>
                        <SelectItem value="existing">Adwords</SelectItem>
                        <SelectItem value="vip">Google</SelectItem>
                        <SelectItem value="vip">Website</SelectItem>
                        <SelectItem value="vip">Referral</SelectItem>
                    </SelectContent>
                </Select>
            </div>

            {/* Four Row End */}

        </div>
    </>
}

export default leads