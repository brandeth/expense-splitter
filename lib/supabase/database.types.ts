
export type Json = string | number | boolean | null | { [key: string]: Json | undefined } | Json[]

export type Database = {
  
  "graphql_public": {
          Tables: {
            [_ in never]: never
          }
          Views: {
            [_ in never]: never
          }
          Functions: {
            "graphql":
{ Args: { "extensions"?: Json,"operationName"?: string,"query"?: string,"variables"?: Json }; Returns: Json
                           }
          }
          Enums: {
            [_ in never]: never
          }
          CompositeTypes: {
            [_ in never]: never
          }
        },"public": {
          Tables: {
            "categories": {
                  Row: {
                    "created_at": string,"group_id": string,"id": string,"name": string
                  }
                  ComputedFields: never
                  Insert: {
                    "created_at"?: string,"group_id": string,"id"?: string,"name": string
                  }
                  Update: {
                    "created_at"?: string,"group_id"?: string,"id"?: string,"name"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "categories_group_id_fkey"
      columns: ["group_id"]
isOneToOne: false
      referencedRelation: "groups"
      referencedColumns: ["id"]
    }
                  ]
                },"expense_splits": {
                  Row: {
                    "amount": number,"expense_id": string,"group_id": string,"member_id": string,"percentage": number | null,"shares": number | null
                  }
                  ComputedFields: never
                  Insert: {
                    "amount": number,"expense_id": string,"group_id": string,"member_id": string,"percentage"?: number | null,"shares"?: number | null
                  }
                  Update: {
                    "amount"?: number,"expense_id"?: string,"group_id"?: string,"member_id"?: string,"percentage"?: number | null,"shares"?: number | null
                  }
                  Relationships: [
                    {
      foreignKeyName: "expense_splits_group_id_expense_id_fkey"
      columns: ["group_id","expense_id"]
isOneToOne: false
      referencedRelation: "expenses"
      referencedColumns: ["group_id","id"]
    },{
      foreignKeyName: "expense_splits_group_id_member_id_fkey"
      columns: ["group_id","member_id"]
isOneToOne: false
      referencedRelation: "group_members"
      referencedColumns: ["group_id","id"]
    }
                  ]
                },"expenses": {
                  Row: {
                    "amount": number,"category": string,"created_at": string,"created_by": string | null,"currency": string,"description": string,"exchange_rate": number,"exchange_rate_overridden": boolean,"group_id": string,"id": string,"notes": string | null,"paid_by": string,"recurring": string | null,"spent_at": string,"split_type": string,"updated_at": string
                  }
                  ComputedFields: never
                  Insert: {
                    "amount": number,"category": string,"created_at"?: string,"created_by"?: string | null,"currency": string,"description": string,"exchange_rate": number,"exchange_rate_overridden"?: boolean,"group_id": string,"id"?: string,"notes"?: string | null,"paid_by": string,"recurring"?: string | null,"spent_at"?: string,"split_type": string,"updated_at"?: string
                  }
                  Update: {
                    "amount"?: number,"category"?: string,"created_at"?: string,"created_by"?: string | null,"currency"?: string,"description"?: string,"exchange_rate"?: number,"exchange_rate_overridden"?: boolean,"group_id"?: string,"id"?: string,"notes"?: string | null,"paid_by"?: string,"recurring"?: string | null,"spent_at"?: string,"split_type"?: string,"updated_at"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "expenses_group_id_fkey"
      columns: ["group_id"]
isOneToOne: false
      referencedRelation: "groups"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "expenses_group_id_paid_by_fkey"
      columns: ["group_id","paid_by"]
isOneToOne: false
      referencedRelation: "group_members"
      referencedColumns: ["group_id","id"]
    }
                  ]
                },"group_members": {
                  Row: {
                    "avatar_color": string,"created_at": string,"email": string | null,"group_id": string,"id": string,"name": string,"position": number,"removed_at": string | null,"user_id": string | null
                  }
                  ComputedFields: never
                  Insert: {
                    "avatar_color": string,"created_at"?: string,"email"?: string | null,"group_id": string,"id"?: string,"name": string,"position": number,"removed_at"?: string | null,"user_id"?: string | null
                  }
                  Update: {
                    "avatar_color"?: string,"created_at"?: string,"email"?: string | null,"group_id"?: string,"id"?: string,"name"?: string,"position"?: number,"removed_at"?: string | null,"user_id"?: string | null
                  }
                  Relationships: [
                    {
      foreignKeyName: "group_members_group_id_fkey"
      columns: ["group_id"]
isOneToOne: false
      referencedRelation: "groups"
      referencedColumns: ["id"]
    }
                  ]
                },"groups": {
                  Row: {
                    "created_at": string,"created_by": string,"currency": string,"description": string,"id": string,"name": string,"updated_at": string
                  }
                  ComputedFields: never
                  Insert: {
                    "created_at"?: string,"created_by"?: string,"currency": string,"description"?: string,"id"?: string,"name": string,"updated_at"?: string
                  }
                  Update: {
                    "created_at"?: string,"created_by"?: string,"currency"?: string,"description"?: string,"id"?: string,"name"?: string,"updated_at"?: string
                  }
                  Relationships: [
                    
                  ]
                },"profiles": {
                  Row: {
                    "created_at": string,"default_currency": string,"display_name": string,"id": string,"updated_at": string
                  }
                  ComputedFields: never
                  Insert: {
                    "created_at"?: string,"default_currency"?: string,"display_name"?: string,"id": string,"updated_at"?: string
                  }
                  Update: {
                    "created_at"?: string,"default_currency"?: string,"display_name"?: string,"id"?: string,"updated_at"?: string
                  }
                  Relationships: [
                    
                  ]
                },"settlements": {
                  Row: {
                    "amount": number,"created_at": string,"created_by": string | null,"currency": string,"exchange_rate": number,"from_member": string,"group_id": string,"id": string,"settled_at": string,"to_member": string
                  }
                  ComputedFields: never
                  Insert: {
                    "amount": number,"created_at"?: string,"created_by"?: string | null,"currency": string,"exchange_rate": number,"from_member": string,"group_id": string,"id"?: string,"settled_at"?: string,"to_member": string
                  }
                  Update: {
                    "amount"?: number,"created_at"?: string,"created_by"?: string | null,"currency"?: string,"exchange_rate"?: number,"from_member"?: string,"group_id"?: string,"id"?: string,"settled_at"?: string,"to_member"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "settlements_group_id_fkey"
      columns: ["group_id"]
isOneToOne: false
      referencedRelation: "groups"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "settlements_group_id_from_member_fkey"
      columns: ["group_id","from_member"]
isOneToOne: false
      referencedRelation: "group_members"
      referencedColumns: ["group_id","id"]
    },{
      foreignKeyName: "settlements_group_id_to_member_fkey"
      columns: ["group_id","to_member"]
isOneToOne: false
      referencedRelation: "group_members"
      referencedColumns: ["group_id","id"]
    }
                  ]
                }
          }
          Views: {
            [_ in never]: never
          }
          Functions: {
            "can_access_group":
{ Args: { "p_group_id": string }; Returns: boolean
                           },
"create_expense":
{ Args: { "p_amount": number,"p_category": string,"p_currency": string,"p_description": string,"p_exchange_rate": number,"p_exchange_rate_overridden": boolean,"p_group_id": string,"p_notes": string,"p_paid_by": string,"p_spent_at": string,"p_split_type": string,"p_splits": Json }; Returns: string
                           },
"create_group":
{ Args: { "p_currency": string,"p_description": string,"p_members": Json,"p_name": string }; Returns: string
                           },
"delete_category":
{ Args: { "p_category_id": string,"p_group_id": string }; Returns: undefined
                           },
"delete_expired_guests":
{ Args: { "max_age"?: string }; Returns: number
                           },
"import_groups":
{ Args: { "payload": Json }; Returns: string[]
                           },
"rename_category":
{ Args: { "p_category_id": string,"p_group_id": string,"p_name": string }; Returns: undefined
                           },
"update_expense":
{ Args: { "p_amount": number,"p_category": string,"p_currency": string,"p_description": string,"p_exchange_rate": number,"p_exchange_rate_overridden": boolean,"p_expense_id": string,"p_group_id": string,"p_notes": string,"p_paid_by": string,"p_spent_at": string,"p_split_type": string,"p_splits": Json }; Returns: undefined
                           }
          }
          Enums: {
            [_ in never]: never
          }
          CompositeTypes: {
            [_ in never]: never
          }
        }
}

type DatabaseWithoutInternals = Omit<Database, '__InternalSupabase'>

type DefaultSchema = DatabaseWithoutInternals[Extract<keyof Database, "public">]

export type Tables<
  DefaultSchemaTableNameOrOptions extends
    | keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never = never
> = DefaultSchemaTableNameOrOptions extends { schema: keyof DatabaseWithoutInternals }
  ? (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
      DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])[TableName] extends {
      Row: infer R
    }
    ? R
    : never
  : DefaultSchemaTableNameOrOptions extends keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
  ? (DefaultSchema["Tables"] & DefaultSchema["Views"])[DefaultSchemaTableNameOrOptions] extends {
      Row: infer R
    }
    ? R
    : never
  : never

export type TablesInsert<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never
> = DefaultSchemaTableNameOrOptions extends { schema: keyof DatabaseWithoutInternals }
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Insert: infer I
    }
    ? I
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
  ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
      Insert: infer I
    }
    ? I
    : never
  : never

export type TablesUpdate<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never
> = DefaultSchemaTableNameOrOptions extends { schema: keyof DatabaseWithoutInternals }
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Update: infer U
    }
    ? U
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
  ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
      Update: infer U
    }
    ? U
    : never
  : never

export type Enums<
  DefaultSchemaEnumNameOrOptions extends
    | keyof DefaultSchema["Enums"]
    | { schema: keyof DatabaseWithoutInternals },
  EnumName extends DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never = never
> = DefaultSchemaEnumNameOrOptions extends { schema: keyof DatabaseWithoutInternals }
  ? DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"][EnumName]
  : DefaultSchemaEnumNameOrOptions extends keyof DefaultSchema["Enums"]
  ? DefaultSchema["Enums"][DefaultSchemaEnumNameOrOptions]
  : never

export type CompositeTypes<
  PublicCompositeTypeNameOrOptions extends
    | keyof DefaultSchema["CompositeTypes"]
    | { schema: keyof DatabaseWithoutInternals },
  CompositeTypeName extends PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never = never
> = PublicCompositeTypeNameOrOptions extends { schema: keyof DatabaseWithoutInternals }
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
  ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
  : never

export const Constants = {
  "graphql_public": {
          Enums: {
            
          }
        },"public": {
          Enums: {
            
          }
        }
} as const
