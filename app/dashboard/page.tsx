"use client"

import React, { useState } from 'react'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import ActivityFeed from '../components/ActivityFeed'
import CalendarView from '../components/CalendarView'
import SearchBar from '../components/SearchBar'
import NetWorthTracker from '../components/NetWorthTracker'

export default function DashboardPage() {
  return (
    <div className="container mx-auto p-6 max-w-7xl">
      <div className="mb-6">
        <h1 className="text-3xl font-bold">Mission Control</h1>
        <p className="text-muted-foreground mt-2">
          Your personal command center for activities, tasks, and finances.
        </p>
      </div>

      <Tabs defaultValue="activities" className="w-full">
        <TabsList className="grid w-full grid-cols-4 lg:w-96">
          <TabsTrigger value="activities" className="text-xs sm:text-sm">
            📋 Activities
          </TabsTrigger>
          <TabsTrigger value="calendar" className="text-xs sm:text-sm">
            📅 Calendar
          </TabsTrigger>
          <TabsTrigger value="search" className="text-xs sm:text-sm">
            🔍 Search
          </TabsTrigger>
          <TabsTrigger value="networth" className="text-xs sm:text-sm">
            💰 Net Worth
          </TabsTrigger>
        </TabsList>

        <TabsContent value="activities" className="mt-6">
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-xl font-semibold">Activity Feed</h2>
              <p className="text-sm text-muted-foreground">
                Track your daily activities and file interactions
              </p>
            </div>
            <ActivityFeed />
          </div>
        </TabsContent>

        <TabsContent value="calendar" className="mt-6">
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-xl font-semibold">Calendar View</h2>
              <p className="text-sm text-muted-foreground">
                Weekly overview of tasks and deadlines
              </p>
            </div>
            <CalendarView />
          </div>
        </TabsContent>

        <TabsContent value="search" className="mt-6">
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-xl font-semibold">Search</h2>
              <p className="text-sm text-muted-foreground">
                Find memory files, documents, and notes
              </p>
            </div>
            <SearchBar />
          </div>
        </TabsContent>

        <TabsContent value="networth" className="mt-6">
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-xl font-semibold">Net Worth Tracker</h2>
              <p className="text-sm text-muted-foreground">
                Monitor your financial accounts and growth
              </p>
            </div>
            <NetWorthTracker />
          </div>
        </TabsContent>
      </Tabs>
    </div>
  )
}