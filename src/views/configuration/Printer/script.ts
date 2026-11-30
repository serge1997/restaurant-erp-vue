import { defineComponent } from "vue";
import Form from "./Form/Form.vue";
import printerService from "@/services/printerService";
import { usePageMixin } from "@/stores/usePageMixin";
import columns from "./columns";
import { usePrinterStore } from "@/stores/usePrinterStore.ts";
import type { PrinterProps } from "@/types/Printer/Printer.ts";

export default defineComponent({
    name: "PrinterView",

    components: {
        Form
    },

    setup() {
        const store = usePrinterStore()
        const {
            data,
            search,
            paginate,
            metaData
        } = usePageMixin(printerService)

        return {
            data,
            search,
            paginate,
            metaData,
            store
        }
    },
    data() {
        return {
            columns: columns,
            service: printerService
        }
    },
    methods: {
        setDataEdit(dataEdit: any) {
            (this.$refs.form as any).populateForm(dataEdit)
        },
        async onSubmitted() {
            await this.search(this.paginate)
            this.store.set(this.data as PrinterProps[])
        }
    },
    async mounted() {
        await this.search(this.paginate)
    },
})
