import { printerConnectionTypeOptions, printerSectorOptions } from "@/types/Printer/Printer";

export default [
    {
        label: "Cod.",
        property: "id"
    },
    {
        label: "Nome",
        property: "name"
    },
    {
        label: "Setor",
        property: "sector",
        format: (val: any) => printerSectorOptions.find(o => o.id === val)?.name || val
    },
    {
        label: "Conexao",
        property: "connection_type",
        format: (val: any) => printerConnectionTypeOptions.find(o => o.id === val)?.name || val
    }
]
