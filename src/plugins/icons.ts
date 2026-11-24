import { h } from 'vue'
import type { IconSet, IconProps } from 'vuetify'
import {
  mdiArrowLeft,
  mdiCartOutline,
  mdiCash,
  mdiCheck,
  mdiClose,
  mdiCreditCardOutline,
  mdiDiamondStone,
  mdiHanger,
  mdiHeart,
  mdiHeartOutline,
  mdiHomeOutline,
  mdiImageOutline,
  mdiInformationOutline,
  mdiLaptop,
  mdiMagnify,
  mdiMagnifyClose,
  mdiMinus,
  mdiPencilOutline,
  mdiPlus,
  mdiShopping,
  mdiStar,
  mdiStorefrontOutline,
  mdiSvg,
  mdiTagOutline,
  mdiTicketPercentOutline,
  mdiTrashCanOutline,
  mdiTruckDeliveryOutline,
  mdiTshirtCrewOutline,
  mdiTuneVariant,
  mdiViewGridOutline,
  mdiWalletOutline,
} from '@mdi/js'

/**
 * SVG icons instead of the 900 KB Material Design Icons font.
 * Templates keep using names like <v-icon>mdi-plus</v-icon>; add new names here.
 * (Generated from the icons the app uses.)
 */
const paths: Record<string, string> = {
  'mdi-arrow-left': mdiArrowLeft,
  'mdi-cart-outline': mdiCartOutline,
  'mdi-cash': mdiCash,
  'mdi-check': mdiCheck,
  'mdi-close': mdiClose,
  'mdi-credit-card-outline': mdiCreditCardOutline,
  'mdi-diamond-stone': mdiDiamondStone,
  'mdi-hanger': mdiHanger,
  'mdi-heart': mdiHeart,
  'mdi-heart-outline': mdiHeartOutline,
  'mdi-home-outline': mdiHomeOutline,
  'mdi-image-outline': mdiImageOutline,
  'mdi-information-outline': mdiInformationOutline,
  'mdi-laptop': mdiLaptop,
  'mdi-magnify': mdiMagnify,
  'mdi-magnify-close': mdiMagnifyClose,
  'mdi-minus': mdiMinus,
  'mdi-pencil-outline': mdiPencilOutline,
  'mdi-plus': mdiPlus,
  'mdi-shopping': mdiShopping,
  'mdi-star': mdiStar,
  'mdi-storefront-outline': mdiStorefrontOutline,
  'mdi-svg': mdiSvg,
  'mdi-tag-outline': mdiTagOutline,
  'mdi-ticket-percent-outline': mdiTicketPercentOutline,
  'mdi-trash-can-outline': mdiTrashCanOutline,
  'mdi-truck-delivery-outline': mdiTruckDeliveryOutline,
  'mdi-tshirt-crew-outline': mdiTshirtCrewOutline,
  'mdi-tune-variant': mdiTuneVariant,
  'mdi-view-grid-outline': mdiViewGridOutline,
  'mdi-wallet-outline': mdiWalletOutline,
}

export const appIconSet: IconSet = {
  component: (props: IconProps) =>
    h(props.tag, { style: null }, [
      h(
        'svg',
        { class: 'v-icon__svg', xmlns: 'http://www.w3.org/2000/svg', viewBox: '0 0 24 24', role: 'img', 'aria-hidden': 'true' },
        [h('path', { d: paths[props.icon as string] ?? (props.icon as string) })],
      ),
    ]),
}
