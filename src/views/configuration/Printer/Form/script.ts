import { defineComponent, reactive } from "vue";
import InputNumber from "primevue/inputnumber";
import { required } from "@/validators";
import { helpers, requiredIf } from "@vuelidate/validators";
import { i18n } from "@/i18n";
import printerService from "@/services/printerService";
import { useFormMixin } from "@/stores/useFormMixin";
import {
    PrinterConnectionTypeEnum,
    printerConnectionTypeOptions,
    printerSectorOptions
} from "@/types/Printer/Printer";

export default defineComponent({
    name: "Form",

    components: {
        InputNumber
    },

    setup(props, { emit }) {
        const form = reactive({
            id: null,
            name: '',
            sector: null,
            connection_type: null,
            ip_address: '',
            port: null,
            os_printer_name: '',
            is_active: true
        })

        const {
            onClearForm,
            onSubmit,
            v,
            notify,
            getTitle,
            populateForm,
            isDisableSaveBtn
        } = useFormMixin(printerService, form, emit)

        return {
            onClearForm,
            onSubmit,
            getTitle,
            populateForm,
            isDisableSaveBtn,
            v,
            notify,
            form
        }
    },

    data() {
        return {
            sectorOptions: printerSectorOptions,
            connectionTypeOptions: printerConnectionTypeOptions
        }
    },

    computed: {
        isNetworkConnection() {
            return this.form.connection_type === PrinterConnectionTypeEnum.NETWORK
        },
        isUsbConnection() {
            return this.form.connection_type === PrinterConnectionTypeEnum.USB
        }
    },

    validations() {
        return {
            form: {
                name: { required },
                sector: { required },
                connection_type: { required },
                ip_address: {
                    required: helpers.withMessage(
                        () => i18n.global.t('validation.required'),
                        requiredIf(() => this.form.connection_type === PrinterConnectionTypeEnum.NETWORK)
                    )
                },
                port: {
                    required: helpers.withMessage(
                        () => i18n.global.t('validation.required'),
                        requiredIf(() => this.form.connection_type === PrinterConnectionTypeEnum.NETWORK)
                    )
                },
                os_printer_name: {
                    required: helpers.withMessage(
                        () => i18n.global.t('validation.required'),
                        requiredIf(() => this.form.connection_type === PrinterConnectionTypeEnum.USB)
                    )
                }
            }
        }
    },

    methods: {
        onChangeConnectionType() {
            this.form.ip_address = ''
            this.form.port = null
            this.form.os_printer_name = ''
        }
    },

    mounted() {
    }
})
