/* eslint-disable */
/**
 * Generated utilities for implementing server-side Convex query and mutation functions.
 *
 * THIS CODE IS AUTOMATICALLY GENERATED.
 *
 * To regenerate, run `npx convex dev`.
 * @module
 */

export function query(queryDef: any): any {
  return queryDef;
}

export function mutation(mutationDef: any): any {
  return mutationDef;
}

export function internalQuery(queryDef: any): any {
  return queryDef;
}

export function internalMutation(mutationDef: any): any {
  return mutationDef;
}

export function action(actionDef: any): any {
  return actionDef;
}

export function internalAction(actionDef: any): any {
  return actionDef;
}

// Mock database context for type compatibility
export interface DataModelFromSchemaDefinition<Schema> {}
export interface DatabaseReader<DataModel> {}
export interface DatabaseWriter<DataModel> {}

export interface QueryCtx<DataModel = any> {
  db: DatabaseReader<DataModel>;
}

export interface MutationCtx<DataModel = any> {
  db: DatabaseWriter<DataModel>;
}

export interface ActionCtx<DataModel = any> {
  db: DatabaseReader<DataModel>;
}