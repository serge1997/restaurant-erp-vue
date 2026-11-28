import { defineComponent } from "vue";
import Form from "./Form/Form.vue";
import printerService from "@/services/printerService";
import { usePageMixin } from "@/stores/usePageMixin";
import columns from "./columns";

export default defineComponent({
    name: "PrinterView",

    components: {
        Form
    },

    setup() {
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
            metaData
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
        }
    },
    async mounted() {
        await this.search(this.paginate)
    },
})
